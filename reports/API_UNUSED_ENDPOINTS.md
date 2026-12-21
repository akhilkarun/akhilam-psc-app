# Unused, Duplicate, and Admin-Only APIs

## 1. Duplicate / Obsolete React Native Service Methods
- `src/features/notes/services/audiobookApiService.ts`: Duplicates `src/features/media/services/mediaApiService.ts` and uses an outdated `AudiobookDetail.tracks` shape instead of `chapters[].tracks[]`. **Recommendation**: Consolidate onto `mediaApiService.ts`.
- `src/components/dashboard/{CommunityPreview,ContinueLearning,CurrentAffairs,DailyQuizCard,DashboardHeader,LearningStatistics,PreparationCard,UpcomingExams}.tsx` + `src/data/dashboardData.ts`: Legacy static dashboard components superseded by dynamic `src/screens/DashboardScreen.tsx`.

## 2. Admin-Only Backend APIs (Intentionally Excluded from Mobile)
- `GET /admin/api/admin/reports/dashboard/overview` (`App\Http\Controllers\Api\Admin\ReportController@overview`)
- `POST /admin/api/admin/reports/exports` (`App\Http\Controllers\Api\Admin\ReportController@export`)
- `GET /admin/api/admin/reports/schedules` (`App\Http\Controllers\Api\Admin\ReportController@schedules`)
- `POST /admin/api/admin/reports/schedules` (`App\Http\Controllers\Api\Admin\ReportController@storeSchedule`)
- `GET /admin/api/admin/reports/{section}` (`App\Http\Controllers\Api\Admin\ReportController@section`)
