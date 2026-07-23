# Servis Rota Backend

Bu backend, servis planlama sisteminin ilk API omurgasidir.

## Ana akis

1. Admin yeni personeli ev adresi ve koordinatiyla kaydeder.
2. Personel kaydi `PassengerProfile.home_location` alaninda PostGIS `POINT` olarak saklanir.
3. Harita ekrani `/api/users/passengers/markers` endpointinden marker verilerini alir.
4. Hatlar `/api/lines` ile tanimlanir.
5. Servis araclari `/api/shuttles` ile surucu ve hatta baglanir.

## Kurulum

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

PowerShell `npm.ps1` dosyasini engellerse:

```bash
npm.cmd install
npm.cmd run dev
```

PostgreSQL veritabaninda PostGIS extension gerekir:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Gelisitirme ortaminda `.env` icindeki `DB_CREATE_POSTGIS_EXTENSION=true` ayari bunu otomatik denemek icin kullanilir.

## Docker ile calistirma

Proje kok dizininden API ve PostGIS veritabanini birlikte baslatmak icin:

```bash
docker compose up --build
```

API: `http://localhost:5000`

Saglik kontrolu:

```bash
curl http://localhost:5000/health
```

Arka planda calistirmak icin:

```bash
docker compose up --build -d
```

Loglari izlemek icin:

```bash
docker compose logs -f api
```

Servisleri durdurmak icin:

```bash
docker compose down
```

Veritabani verileri `postgres_data` Docker volume'unda saklanir. Veritabani dahil temiz baslangic yapmak icin:

```bash
docker compose down -v
```

Docker gelistirme ortaminda varsayilan admin kullanicisi otomatik olusturulur:

```text
email: admin@example.com
password: admin123
```

## Endpointler

### Admin girisi

`POST /api/auth/login`

```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

Donen `data.token` degeri korumali endpointlerde kullanilir:

```http
Authorization: Bearer TOKEN
```

### Giris yapan kullanici

`GET /api/auth/me`

Bu endpoint ve asagidaki admin islemleri token ister.

### Hat olustur

`POST /api/lines`

```json
{
  "line_name": "Kartal - Esenler",
  "description": "Kartal'dan Esenler'e sabah servis hatti",
  "start_latitude": 40.888,
  "start_longitude": 29.19,
  "end_latitude": 41.043,
  "end_longitude": 28.876,
  "estimated_duration_minutes": 75
}
```

### Hatlari listele

`GET /api/lines`

### Hat guncelle

`PATCH /api/lines/:id`

```json
{
  "description": "Sabah ve aksam servis hatti",
  "estimated_duration_minutes": 80,
  "is_active": true
}
```

### Hat pasife al

`DELETE /api/lines/:id`

### Personel kaydet

`POST /api/users/passengers`

```json
{
  "email": "personel@example.com",
  "password": "123456",
  "full_name": "Ayse Yilmaz",
  "phone_number": "5551112233",
  "home_address": "Kartal, Istanbul",
  "latitude": 40.888,
  "longitude": 29.19,
  "pickup_notes": "Ana cadde uzeri",
  "assigned_line_id": 1
}
```

### Personelleri listele

`GET /api/users/passengers`

### Harita markerlarini getir

`GET /api/users/passengers/markers`

### Personeli hatta ata

`PATCH /api/users/passengers/:profileId/line`

```json
{
  "line_id": 1
}
```

### Surucu kaydet

`POST /api/users/drivers`

```json
{
  "email": "sofor@example.com",
  "password": "123456",
  "full_name": "Mehmet Demir",
  "phone_number": "5552223344"
}
```

### Suruculeri listele

`GET /api/users/drivers`

### Servis araci kaydet

`POST /api/shuttles`

```json
{
  "license_plate": "34 ABC 123",
  "seat_capacity": 16,
  "vehicle_model": "Mercedes Sprinter",
  "current_driver_id": 2,
  "line_id": 1
}
```

### Servis araclarini listele

`GET /api/shuttles`

### Servis araci detayi

`GET /api/shuttles/:id`

### Servis araci guncelle

`PATCH /api/shuttles/:id`

```json
{
  "seat_capacity": 18,
  "is_operational": true
}
```

### Servis araci pasife al

`DELETE /api/shuttles/:id`

### Gunluk rota olustur

`POST /api/routes/generate`

```json
{
  "line_id": 1,
  "route_date": "2026-07-21"
}
```

Rota olusturma su mantikla calisir:

1. Secilen hatta bagli aktif personeller alinir.
2. Secilen hatta bagli operasyonel servis araclari alinir.
3. Hattin baslangic noktasi varsa rota oradan baslar.
4. Her adimda mevcut konuma en yakin personel secilir.
5. Mesafe hesabi icin Haversine formulu kullanilir.
6. Personeller servis kapasitesine gore araclara dagitilir.

Bu yaklasim tam matematiksel optimum degildir; ancak basit koordinat siralamasindan daha gercekci bir en yakin komsu rota siralamasi uretir.

## Siradaki mantikli adimlar

1. Admin login ve JWT auth eklemek.
2. Role bazli yetki kontrolu eklemek.
3. PostGIS ile hatta en yakin personelleri veya belirli yaricap icindeki personelleri sorgulamak.
4. Frontend harita ekraninda marker, hat ve atama panelini yapmak.
5. Gunluk rota olusturma algoritmasini `DailyRoute` modeli uzerine kurmak.
