import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Pair } from '@/types';

/**
 * Экспортирует пары в PDF
 */
export async function exportPairsToPDF(pairs: Pair[], filename: string = 'pairs.pdf') {
  try {
    // Создаём HTML для рендеринга
    const html = generatePairsHTML(pairs);
    const element = document.createElement('div');
    element.innerHTML = html;
    element.style.padding = '20px';
    element.style.backgroundColor = 'white';
    element.style.width = '210mm'; // A4 width
    element.style.margin = '0';
    document.body.appendChild(element);

    // Конвертируем в canvas
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    // Удаляем временный элемент
    document.body.removeChild(element);

    // Создаём PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageHeight = pdf.internal.pageSize.getHeight();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgHeight = (canvas.height * pageWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    // Добавляем изображение на страницы
    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Сохраняем
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw error;
  }
}

/**
 * Генерирует HTML таблицы пар
 */
function generatePairsHTML(pairs: Pair[]): string {
  const rowsHTML = pairs
    .map(
      (pair, index) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${index + 1}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">
        <strong>${pair.fighter1.full_name}</strong><br>
        <small>${pair.fighter1.club_name}</small><br>
        <small>${pair.fighter1.age} лет | ${pair.fighter1.weight_kg} кг | ${pair.fighter1.fights_count} боёв</small>
      </td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center; font-weight: bold; font-size: 12px;">vs</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">
        <strong>${pair.fighter2.full_name}</strong><br>
        <small>${pair.fighter2.club_name}</small><br>
        <small>${pair.fighter2.age} лет | ${pair.fighter2.weight_kg} кг | ${pair.fighter2.fights_count} боёв</small>
      </td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">
        <span style="
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: bold;
          background-color: ${pair.status === 'finished' ? '#d1fae5' : pair.status === 'in_ring' ? '#fed7aa' : '#dbeafe'};
          color: ${pair.status === 'finished' ? '#065f46' : pair.status === 'in_ring' ? '#92400e' : '#0c2d6b'};
        ">
          ${pair.status === 'finished' ? '✓ Завершено' : pair.status === 'in_ring' ? 'На ринге' : 'Ожидание'}
        </span>
      </td>
    </tr>
  `
    )
    .join('');

  return `
    <div style="font-family: Arial, sans-serif;">
      <h1 style="text-align: center; margin-bottom: 20px;">Пары боксёрского турнира</h1>
      <p style="text-align: center; color: #666; margin-bottom: 20px;">
        Дата создания: ${new Date().toLocaleString('ru-RU')}
      </p>
      
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <thead>
          <tr style="background-color: #f3f4f6;">
            <th style="padding: 10px; border-bottom: 2px solid #333; text-align: center; font-weight: bold;">№</th>
            <th style="padding: 10px; border-bottom: 2px solid #333; font-weight: bold;">Красный угол</th>
            <th style="padding: 10px; border-bottom: 2px solid #333; text-align: center; font-weight: bold;"></th>
            <th style="padding: 10px; border-bottom: 2px solid #333; font-weight: bold;">Синий угол</th>
            <th style="padding: 10px; border-bottom: 2px solid #333; text-align: center; font-weight: bold;">Статус</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHTML}
        </tbody>
      </table>

      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
        <p><strong>Всего пар:</strong> ${pairs.length}</p>
        <p><strong>Завершено:</strong> ${pairs.filter((p) => p.status === 'finished').length}</p>
        <p><strong>В процессе:</strong> ${pairs.filter((p) => p.status !== 'finished').length}</p>
      </div>
    </div>
  `;
}
