# Sistem Manajemen Hotel – Frontend

## 1. Run the app

### 1.1 Clone Repository

```sh
git clone https://github.com/codenito-id/sistem-manajemen-hotel-frontend.git
cd sistem-manajemen-hotel-frontend
```

### 1.2 Install Dependencies

```sh
npm install .
```

### 1.3 Env Configuration

1. Create your .env file

```sh
touch .env
```

2. Copy and paste below into your .env file

```sh
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXTAUTH_SECRET=your_secret_key
NEXT_PUBLIC_BOOKING_API_KEY=booking_public
```

### 1.4 Build the app

```sh
npm run build
```

### 1.5 Start the App

```sh
npm run start
```

Server akan berjalan di http://localhost:3000.

### 1.6 Akses website sistem-manajemen-hotel

Bagi tamu atau guest dapat mengunjungi

```sh
http://localhost:3000.
```

dan bagi admin dapat mengunjungi

```sh
http://localhost:3000/admin/login
```
