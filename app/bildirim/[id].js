import { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  Linking,
  Share,
  ActivityIndicator,
} from 'react-native';
import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import * as Haptics from 'expo-haptics';
import Buton from '../../components/Buton';
import {
  bildirimGetir,
  bildirimDurumGuncelle,
  bildirimSil,
} from '../../utils/storage';

const DURUMLAR = [
  { ad: 'Beklemede', renk: '#B7791F' },
  { ad: 'İşlemde', renk: '#2563EB' },
  { ad: 'Çözüldü', renk: '#16A34A' },
];

export default function BildirimDetay() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [bildirim, setBildirim] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [durumGuncelleniyor, setDurumGuncelleniyor] = useState(false);

  useEffect(() => {
    let aktif = true;

    async function veriGetir() {
      try {
        const sonuc = await bildirimGetir(id);

        if (aktif) setBildirim(sonuc);
      } catch (hata) {
        if (aktif) Alert.alert('Bildirim okunamadı.');
      } finally {
        if (aktif) setYukleniyor(false);
      }
    }

    veriGetir();

    return () => {
      aktif = false;
    };
  }, [id]);

  // Harici harita uygulamasını aç
  async function haritadaAc() {
    const { latitude, longitude } = bildirim.konum;

    const url =
      'https://www.google.com/maps/search/?api=1' +
      `&query=${latitude},${longitude}`;

    try {
      await Linking.openURL(url);
    } catch (hata) {
      Alert.alert('Hata', 'Harita açılamadı.');
    }
  }

  // Bildirim durumunu güncelleme
  async function durumDegistir(yeniDurum) {
    if (durumGuncelleniyor || bildirim.durum === yeniDurum) return;

    setDurumGuncelleniyor(true);

    try {
      const guncel = await bildirimDurumGuncelle(bildirim.id, yeniDurum);

      if (guncel) {
        setBildirim(guncel);
      } else {
        setBildirim({ ...bildirim, durum: yeniDurum });
      }

      try {
        await Haptics.selectionAsync();
      } catch (hata) {
        console.log('Haptics kullanılamadı.');
      }
    } catch (hata) {
      Alert.alert('Hata', 'Bildirim durumu güncellenemedi.');
    } finally {
      setDurumGuncelleniyor(false);
    }
  }

  // Bildirimi Share API ile paylaşma
  async function paylas() {
    try {
      const { latitude, longitude } = bildirim.konum;
      const haritaLinki =
        `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      const tarihMetni = new Date(bildirim.tarih).toLocaleString('tr-TR');

      const mesaj = [
        `Akıllı Kampüs Sorun Bildirimi`,
        `Başlık: ${bildirim.baslik}`,
        `Kategori: ${bildirim.kategori}`,
        `Durum: ${bildirim.durum}`,
        `Açıklama: ${bildirim.aciklama}`,
        `Tarih: ${tarihMetni}`,
        bildirim.adres ? `Adres: ${bildirim.adres}` : null,
        `Konum: ${haritaLinki}`,
      ]
        .filter(Boolean)
        .join('\n');

      await Share.share({
        title: bildirim.baslik,
        message: mesaj,
      });
    } catch (hata) {
      Alert.alert('Hata', 'Bildirim paylaşılamadı.');
    }
  }

  // Silme işlemi
  function sil() {
    Alert.alert(
      'Bildirimi Sil',
      'Bu bildirimi silmek istediğinize emin misiniz?',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await bildirimSil(id);
              router.back();
            } catch (hata) {
              Alert.alert(
                'Hata',
                'Bildirim silinemedi.'
              );
            }
          },
        },
      ]
    );
  }

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator
          size="large"
          color="#145C50"
        />
      </View>
    );
  }

  if (!bildirim) {
    return (
      <View style={styles.orta}>
        <Text>Bildirim bulunamadı.</Text>
      </View>
    );
  }

  const seciliDurumBilgisi =
    DURUMLAR.find((d) => d.ad === bildirim.durum) || DURUMLAR[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image
        source={{ uri: bildirim.fotograf }}
        style={styles.fotograf}
      />

      <View style={styles.kart}>
        <Text style={styles.baslik}>
          {bildirim.baslik}
        </Text>

        <Text style={styles.kategori}>
          {bildirim.kategori}
        </Text>

        <Text style={styles.aciklama}>
          {bildirim.aciklama}
        </Text>

        <Text>
          Tarih: {new Date(bildirim.tarih)
            .toLocaleString('tr-TR')}
        </Text>

        <Text style={[styles.durum, { color: seciliDurumBilgisi.renk }]}>
          Durum: {bildirim.durum}
        </Text>
      </View>

      <View style={styles.kart}>
        <Text style={styles.altBaslik}>
          Durumu Güncelle
        </Text>

        <View style={styles.durumSatiri}>
          {DURUMLAR.map((item) => {
            const secili = bildirim.durum === item.ad;

            return (
              <Pressable
                key={item.ad}
                disabled={durumGuncelleniyor}
                onPress={() => durumDegistir(item.ad)}
                style={[
                  styles.durumSecenek,
                  secili && {
                    backgroundColor: item.renk,
                    borderColor: item.renk,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.durumSecenekYazi,
                    secili && { color: '#FFFFFF' },
                  ]}
                >
                  {item.ad}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.kart}>
        <Text style={styles.altBaslik}>
          📍 Konum bilgisi
        </Text>

        <Text>
          {bildirim.adres || 'Adres bulunamadı.'}
        </Text>

        <Text>
          Enlem: {bildirim.konum.latitude.toFixed(6)}
        </Text>

        <Text>
          Boylam: {bildirim.konum.longitude.toFixed(6)}
        </Text>
      </View>

      <MapView
        style={styles.harita}
        initialRegion={{
          latitude: bildirim.konum.latitude,
          longitude: bildirim.konum.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >
        <Marker
          coordinate={bildirim.konum}
          title={bildirim.baslik}
          description={bildirim.kategori}
        />
      </MapView>

      <Buton
        baslik="Haritada Aç"
        onPress={haritadaAc}
      />

      <Buton
        baslik="Paylaş"
        renk="#0284C7"
        onPress={paylas}
      />

      <Buton
        baslik="Bildirimi Sil"
        renk="#DC2626"
        onPress={sil}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fotograf: {
    width: '100%',
    height: 230,
    borderRadius: 12,
  },
  kart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  baslik: {
    fontSize: 25,
    fontWeight: 'bold',
  },
  altBaslik: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  kategori: {
    color: '#145C50',
    fontWeight: 'bold',
  },
  aciklama: {
    fontSize: 16,
    lineHeight: 24,
  },
  durum: {
    color: '#B7791F',
    fontWeight: 'bold',
  },
  durumSatiri: {
    flexDirection: 'row',
    gap: 8,
  },
  durumSecenek: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  durumSecenekYazi: {
    fontWeight: 'bold',
    color: '#334155',
  },
  harita: {
    width: '100%',
    height: 230,
    borderRadius: 12,
  },
});
