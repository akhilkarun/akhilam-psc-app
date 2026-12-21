# APIs Implemented in Backend but Missing from React Native

| Method | Endpoint | Purpose | Suggested Screen / Service | Priority |
|---|---|---|---|---|
| `GET` | `/api/v1/chapters/{chapter:uuid}` | `App\Http\Controllers\Api\V1\MobileCatalogController@showChapter` | Mobile service & screen wiring | High |
| `GET` | `/api/v1/examinations/{exam:uuid}/configuration` | `App\Http\Controllers\Api\V1\MobileMultiExamController@configuration` | Mobile service & screen wiring | High |
| `GET` | `/api/v1/examinations/{exam:uuid}/subjects` | `App\Http\Controllers\Api\V1\MobileMultiExamController@subjects` | Mobile service & screen wiring | High |
| `GET` | `/api/v1/features` | `App\Http\Controllers\Api\V1\MobileMultiExamController@features` | Mobile service & screen wiring | High |
| `GET` | `/api/v1/master/lookups` | `App\Http\Controllers\Api\V1\MobileCatalogController@lookups` | Mobile service & screen wiring | High |
| `GET` | `/api/v1/me/feature-access` | `App\Http\Controllers\Api\V1\MobileMultiExamController@myFeatureAccess` | Mobile service & screen wiring | High |
