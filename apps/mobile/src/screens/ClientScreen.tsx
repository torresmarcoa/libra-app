import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Action, Card, colors, styles } from '../components/Ui';
import { getBackend, isTestEnvironment } from '../lib/backend';
import { type RequestRow } from '../lib/requests';
import { services, statusLabel, type ServiceType } from '../lib/services';

export function ClientScreen({ userId }: { userId: string }) {
  const [selected, setSelected] = useState<ServiceType>('librador');
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await getBackend()
      .from('service_requests')
      .select('*')
      .eq('client_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
    setLoading(false);
    if (error) Alert.alert('No pudimos cargar tus servicios', error.message);
    else setRequests(data ?? []);
  }, [userId]);

  useEffect(() => {
    void load();
    const sb = getBackend();
    const channel = sb.channel(`mobile-client-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests', filter: `client_id=eq.${userId}` }, () => { void load(); })
      .subscribe();
    return () => { void sb.removeChannel(channel); };
  }, [load, userId]);

  async function submit(type: ServiceType, sos: boolean) {
    if (!isTestEnvironment) {
      Alert.alert('Solo pruebas', 'La creación de solicitudes se habilitará tras completar pagos y validación operativa.');
      return;
    }
    setSending(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') throw new Error('Activa el permiso de ubicación para enviar tu posición real.');
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      Alert.alert(
        sos ? 'Confirmar SOS de prueba' : 'Confirmar solicitud de prueba',
        `Servicio: ${services.find((s) => s.type === type)?.label}\nUbicación: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}\n\nEsta prueba no procesa pagos.`,
        [
          { text: 'Cancelar', style: 'cancel', onPress: () => setSending(false) },
          { text: 'Enviar', onPress: () => { void createRequest(type, sos, latitude, longitude); } },
        ],
      );
    } catch (error) {
      setSending(false);
      Alert.alert('No pudimos obtener tu ubicación', error instanceof Error ? error.message : 'Intenta de nuevo.');
    }
  }

  async function createRequest(type: ServiceType, sos: boolean, latitude: number, longitude: number) {
    try {
      const { error } = await getBackend().from('service_requests').insert({
        client_id: userId,
        service_type: type,
        origin_lat: latitude,
        origin_lng: longitude,
        origin_address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
        payment_method: 'card',
        notes: sos ? '[EMERGENCIA][priority=sos][MOBILE_TEST]' : '[MOBILE_TEST]',
        status: 'pending',
      });
      if (error) throw error;
      Alert.alert('Solicitud enviada', 'Aparecerá en la lista y podrá verla un proveedor de pruebas aprobado.');
      await load();
    } catch (error) {
      Alert.alert('No se pudo enviar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setSending(false);
    }
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { setLoading(true); void load(); }} />}>
      <Text style={styles.heading}>¿Necesitas ayuda?</Text>
      <Text style={styles.body}>Envía tu ubicación y sigue el avance de tu servicio.</Text>
      <Text style={styles.testBanner}>MVP de pruebas · Los pagos aún no están conectados.</Text>
      <Action title={sending ? 'Obteniendo ubicación…' : 'SOS · Solicitar librador'} onPress={() => { void submit('librador', true); }} disabled={sending} danger />

      <Text style={styles.subheading}>Servicios</Text>
      <View style={{ gap: 8 }}>
        {services.map((service) => (
          <Pressable key={service.type} accessibilityRole="radio" accessibilityState={{ selected: selected === service.type }} onPress={() => setSelected(service.type)}>
            <Card>
              <View style={styles.row}>
                <Text style={{ color: colors.blue, fontSize: 18 }}>{selected === service.type ? '●' : '○'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.subheading}>{service.label}</Text>
                  <Text style={styles.body}>Tarifa base de referencia: ${service.baseFee} MXN</Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
      <Action title={sending ? 'Preparando solicitud…' : 'Solicitar servicio de prueba'} onPress={() => { void submit(selected, false); }} disabled={sending} />

      <Text style={styles.subheading}>Mis solicitudes</Text>
      {loading && <ActivityIndicator color={colors.blue} />}
      {!loading && requests.length === 0 && <Text style={styles.body}>Aún no tienes solicitudes.</Text>}
      {requests.map((request) => (
        <Card key={request.id}>
          <Text style={styles.subheading}>{services.find((s) => s.type === request.service_type)?.label ?? request.service_type}</Text>
          <Text style={styles.body}>{statusLabel[request.status] ?? request.status}</Text>
          <Text style={styles.body}>{new Date(request.created_at).toLocaleString('es-MX')}</Text>
          <Text style={styles.body}>Folio: {request.id.slice(0, 8)}</Text>
        </Card>
      ))}
    </ScrollView>
  );
}
