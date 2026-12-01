# Akıllı Kampüs: Fotoğraflı ve Konum Tabanlı Sorun Bildirim Uygulaması

Mobil Programlama dersi laboratuvar föyü kapsamında React Native ve Expo (JavaScript) kullanılarak geliştirilmiş, fotoğraflı ve konum tabanlı yerel kampüs sorun bildirim uygulamasıdır.

## Amaç

Öğrencilerin kampüs içerisinde karşılaştıkları altyapı, elektrik, internet, temizlik, donanım ve benzeri sorunları fotoğraf ve GPS/adres bilgisi ile birlikte cihazın yerel depolama alanında kaydedebilmesi, listeleyebilmesi, harita üzerinde görüntüleyebilmesi ve durumlarını takip edebilmesi.

## Kullanılan Teknolojiler

- **React Native** & **Expo** (JavaScript)
- **Expo Router** (Dosya tabanlı sayfa yönlendirme)
- **expo-image-picker** (Kamera ve galeri erişimi)
- **expo-location** (GPS koordinatları ve ters coğrafi kodlama ile adres bilgisi)
- **expo-file-system** (`expo-file-system/legacy` ile kalıcı fotoğraf saklama)
- **@react-native-async-storage/async-storage** (Kalıcı bildirim verisi saklama)
- **react-native-maps** (Harita ve konum işaretçisi)
- **expo-haptics** (Dokunsal geri bildirim)
- **Linking** & **Share** (Harici harita uygulaması açma ve bildirim paylaşımı)

## Özellikler

### Temel Özellikler
- **Ana Sayfa (`app/index.js`)**: Uygulama özeti, durum istatistikleri (Toplam, Bekleyen, İşlemde, Çözüldü) ve sayfa geçişleri.
- **Yeni Bildirim (`app/yeni-bildirim.js`)**: Kameradan fotoğraf çekme veya galeriden seçme, izin kontrolü, GPS koordinatı ve adres alma, kategori seçimi, titreşimli kayıt.
- **Bildirimlerim (`app/bildirimler.js`)**: `FlatList` ile listeleme, başlık ve açıklamaya göre arama, kategoriye göre filtreleme.
- **Bildirim Detayı (`app/bildirim/[id].js`)**: Fotoğraf, açıklama, tarih, konum ve `MapView` üzerinde konum işaretçisi, Google Maps'te açma ve bildirim silme.

### Ek Geliştirme Görevleri (Adım 14)
1. **Bildirim Durumu Güncelleme**: Detay sayfasından bildirim durumunu `Beklemede`, `İşlemde` veya `Çözüldü` olarak güncelleme ve ana sayfa istatistiklerinin otomatik yenilenmesi.
2. **Tüm Bildirimleri Tek Haritada Gösterme (`app/kampus-haritasi.js`)**: Kayıtlı tüm bildirimlerin kategorilere göre renklendirilmiş `Marker` işaretçileri ile tek haritada görüntülenmesi.
3. **Bildirim Paylaşma**: Detay sayfasından React Native `Share` API ile bildirim bilgilerini ve Google Maps konum bağlantısını paylaşma.

## Çalıştırma Komutları

```bash
npm install
npx expo start --go --clear
```

Aynı ağda bağlantı sorunu yaşanırsa tünel modu kullanılabilir:

```bash
npx expo start --go --tunnel
```

## Ekran Görüntüleri

> Teslim öncesinde fiziksel cihaz (Expo Go) üzerinden alınan ekran görüntülerini buraya ekleyebilirsiniz (kişisel veri veya izinsiz kişi fotoğrafı içermemesine dikkat ediniz).
