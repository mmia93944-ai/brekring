# Исправление синхронизации данных Supabase между устройствами

## Проблема

При добавлении заявок (registration applications) через форму, данные сохранялись в Supabase, но не отображались при заходе с другого устройства. Это происходило потому, что:

1. Zustand store использовал `localStorage` для хранения данных
2. `localStorage` хранит данные только в браузере одного устройства
3. При загрузке страницы данные брались ТОЛЬКО из localStorage, а не из базы данных
4. На другом устройстве localStorage пуст → данные не отображались

## Решение

Была добавлена автоматическая загрузка данных из Supabase при инициализации приложения:

### Изменения в `src/store/useClubStore.ts`

Добавлен метод `setApplications` для установки всех заявок сразу:

```typescript
type ClubState = {
  // ... существующие поля
  /** Установить все заявки (для синхронизации с базой данных) */
  setApplications: (applications: RegistrationApplication[]) => void;
  // ...
};

// В реализации store:
setApplications: (newApplications) =>
  set({ applications: newApplications }),
```

### Изменения в `src/hooks/useApplications.ts`

1. Добавлена автоматическая загрузка данных из Supabase при монтировании компонента
2. Функция `loadAllApplicationsFromSupabase` теперь обновляет состояние store
3. Функция `loadApplicationsFromSupabase` для загрузки по событию также обновляет store

```typescript
// Автоматическая загрузка при монтировании
useEffect(() => {
  const isConfigured = !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  setIsSupabaseEnabled(isConfigured);
  
  // Load applications from Supabase on mount if enabled
  if (isConfigured && !isInitialized) {
    loadAllApplicationsFromSupabase().then(() => {
      setIsInitialized(true);
    });
  }
}, [isInitialized, loadAllApplicationsFromSupabase]);

// Загрузка всех заявок и обновление store
const loadAllApplicationsFromSupabase = useCallback(async () => {
  if (!isSupabaseEnabled) {
    return [];
  }

  setIsLoading(true);
  setError(null);
  try {
    const apps = await getAllApplications();
    // Update the store with data from Supabase
    setApplications(apps);
    return apps;
  } catch (err) {
    console.error('Error loading from Supabase:', err);
    setError('Failed to load from database');
    return [];
  } finally {
    setIsLoading(false);
  }
}, [isSupabaseEnabled, setApplications]);
```

## Как это работает теперь

1. **При загрузке страницы на ЛЮБОМ устройстве:**
   - Хук `useApplications()` автоматически загружает все заявки из Supabase
   - Данные сохраняются в Zustand store
   - Store обновляет localStorage для офлайн-работы

2. **При добавлении новой заявки:**
   - Заявка сразу добавляется в локальное состояние (для мгновенного отклика UI)
   - Параллельно отправляется в Supabase
   - При успехе данные синхронизируются

3. **На другом устройстве:**
   - При загрузке страницы данные автоматически загружаются из Supabase
   - Состав пар отображается корректно

## Проверка работы

1. Откройте приложение на устройстве A
2. Добавьте несколько заявок через форму регистрации
3. Откройте приложение на устройстве B (в режиме инкогнито или другом браузере)
4. Перейдите на страницу администратора (`/admin/pairs`)
5. Заявки должны отобразиться

## Примечания

- Для работы синхронизации должны быть заданы переменные окружения:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Если Supabase не настроен, приложение работает в локальном режиме (данные только в localStorage)
- При загрузке из Supabase данные также сохраняются в localStorage для офлайн-работы