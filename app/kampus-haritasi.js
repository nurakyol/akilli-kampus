import { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  useRouter,
  useFocusEffect,
} from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import Buton from '../components/Buton';
import { bildirimleriGetir } from '../utils/storage';

const KATEGORI_RENKLERI = {
  Altyapı: '#DC2626',
  Elektrik: '#D97706',
  İnternet: '#2563EB',
  Temizlik: '#16A34A',
  Donanım: '#7C3AED',
  Diğer: '#475569',
};

export default function KampusHaritasi() {
  const router = useRouter();
  const haritaRef = useRef(null);

  const [bildirimler, setBildirimler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;

      setYukleniyor(true);

      bildirimleriGetir()
        .then((veri) => {
          if (aktif) {
            const konumluBildirimler = veri.filter(
              (item) =>
                item.konum &&
                typeof item.konum.latitude === 'number' &&
                typeof item.konum.longitude === 'number'
            );
            setBildirimler(konumluBildirimler);
          }
        })
        .catch(() => {
          if (aktif) Alert.alert('Hata', 'Bildirimler okunamadı.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });

      return () => {
        aktif = false;
      };
    }, [])
  );

  function tumKonumlariSigdir() {
    if (!haritaRef.current || bildirimler.length === 0) return;

    if (bildirimler.length === 1) {
      haritaRef.current.animateToRegion(
        {
          latitude: bildirimler[0].konum.latitude,
          longitude: bildirimler[0].konum.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        300
      );
      return;
    }

    const koordinatlar = bildirimler.map((item) => item.konum);

    haritaRef.current.fitToCoordinates(koordinatlar, {
      edgePadding: {
        top: 60,
        right: 60,
        bottom: 60,
        left: 60,
      },
      animated: true,
    });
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

  if (bildirimler.length === 0) {
    return (
      <View style={styles.bosAlan}>
        <Text style={{ fontSize: 48 }}>🗺️</Text>
        <Text style={styles.bosBaslik}>
          Haritada gösterilecek bildirim bulunamadı.
        </Text>
        <Text style={styles.bosAlt}>
          Konum bilgisi eklenmiş bildirim oluşturduğunuzda burada görüntülenecektir.
        </Text>

        <View style={styles.bosButon}>
          <Buton
            baslik="📷 Yeni Bildirim Oluştur"
            onPress={() => router.push('/yeni-bildirim')}
          />
        </View>
      </View>
    );
  }

  const ilkKonum = bildirimler[0].konum;

  return (
    <View style={styles.container}>
      <MapView
        ref={haritaRef}
        style={styles.harita}
        initialRegion={{
          latitude: ilkKonum.latitude,
          longitude: ilkKonum.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onMapReady={tumKonumlariSigdir}
      >
        {bildirimler.map((item) => (
          <Marker
            key={item.id}
            coordinate={item.konum}
            title={item.baslik}
            description={`${item.kategori} • ${item.durum}`}
            pinColor={KATEGORI_RENKLERI[item.kategori] || '#475569'}
            onCalloutPress={() =>
              router.push({
                pathname: '/bildirim/[id]',
                params: { id: item.id },
              })
            }
          />
        ))}
      </MapView>

      <View style={styles.bilgiKutusu}>
        <Text style={styles.bilgiBaslik}>
          Toplam {bildirimler.length} bildirim işaretlendi
        </Text>

        <View style={styles.renkListesi}>
          {Object.entries(KATEGORI_RENKLERI).map(([kategori, renk]) => (
            <View key={kategori} style={styles.renkOgesi}>
              <View style={[styles.renkNokta, { backgroundColor: renk }]} />
              <Text style={styles.renkMetin}>{kategori}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bosAlan: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  bosBaslik: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
  },
  bosAlt: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  bosButon: {
    width: '100%',
    marginTop: 8,
  },
  harita: {
    flex: 1,
  },
  bilgiKutusu: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  bilgiBaslik: {
    fontWeight: 'bold',
    color: '#145C50',
    fontSize: 15,
  },
  renkListesi: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  renkOgesi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  renkNokta: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  renkMetin: {
    fontSize: 12,
    color: '#334155',
  },
});
