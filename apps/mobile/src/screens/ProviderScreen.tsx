import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, RefreshControl, ScrollView, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Action, Card, colors, styles } from '../components/Ui';
import { getBackend, isTestEnvironment } from '../lib/backend';
import { distanceKm, nextStatus, type ProviderRow, type RequestRow } from '../lib/requests';
import { services, statusLabel } from '../lib/services';

export function ProviderScreen({ userId }: { userId: string }) {
  const [provider, setProvider] = useState<ProviderRow | null>(null);
  const [allowedServices, setAllowedServices] = useState<string[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sb = getBackend();
    const { data: p, error: providerError } = await sb.from('providers').select('*').eq('user_id', userId).maybeSingle();
    if (providerError) {
      setLoading(false);
      Alert.alert('No pudimos cargar tu perfil', providerError.message);
      return;
    }
    setProvider(p);
    if (!p) { setRequests([]); setLoading(false); return; }
    const [{ data: offered }, { data: jobs, error: jobsError }] = await Promise.all([
      sb.from('provider_services').select('service_type').eq('provider_id', p.id).eq('active', true),
      sb.from('service_requests').select('*').or(`status.eq.pending,provider_id.eq.${p.id}`).not('status', 'in', '(completed,cancelled)').order('created_at', { ascending: false }).limit(50),
    ]);
    setAllowedServices([p.type, ...(offered ?? []).map((service) => service.service_type)]);
    setRequests(jobs ?? []);
    setLoading(false);
    if (jobsError) Alert.alert('No pudimos cargar solicitudes', jobsError.message);
  }, [userId]);

  useEffect(() => {
    void load();
    const sb = getBackend();
    const channel = sb.channel(`mobile-provider-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests' }, () => { void load(); })
      .subscribe();
    return () => { void sb.removeChannel(channel); };
  }, [load, userId]);

  useEffect(() => {
    if (!provider?.is_online || provider.status !== 'approved') return;
    let cancelled = false;
    let subscription: Location.LocationSubscription | undefined;
    void (async () => {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      if (permission.status !== 'granted') {
        Alert.alert('Ubicación necesaria', 'Permite la ubicación para recibir servicios cercanos.');
        return;
      }
      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 25000, distanceInterval: 30 },
        ({ coords }) => {
          if (cancelled) return;
          void getBackend().from('providers').update({
            current_lat: coords.latitude,
            current_lng: coords.longitude,
            last_location_at: new Date().toISOString(),
          }).eq('id', provider.id);
        },
      );
      if (cancelled) subscription.remove();
    })().catch((error) => {
      if (!cancelled) Alert.alert('GPS no disponible', error instanceof Error ? error.message : 'Intenta de nuevo.');
    });
    return () => { cancelled = true; subscription?.remove(); };
  }, [provider?.id, provider?.is_online, provider?.status]);

  const eligible = useMemo(() => {
    if (!provider?.is_online || provider.status !== 'approved') return [];
    return requests.filter((request) => {
      if (request.status !== 'pending' || request.provider_id || !allowedServices.includes(request.service_type)) return false;
      if (provider.current_lat == null || provider.current_lng == null) return false;
      return distanceKm(
        { lat: provider.current_lat, lng: provider.current_lng },
        { lat: request.origin_lat, lng: request.origin_lng },
      ) <= Number(provider.coverage_radius_km ?? 10);
    });
  }, [allowedServices, provider, requests]);
  const assigned = requests.filter((request) => request.provider_id === provider?.id);

  async function toggleOnline() {
    if (!provider || provider.status !== 'approved' || !isTestEnvironment) return;
    setBusy(true);
    try {
      if (!provider.is_online) {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') throw new Error('Permite la ubicación antes de ponerte en servicio.');
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const { error } = await getBackend().from('providers').update({
          is_online: true,
          current_lat: current.coords.latitude,
          current_lng: current.coords.longitude,
          last_location_at: new Date().toISOString(),
        }).eq('id', provider.id);
        if (error) throw error;
      } else {
        const { error } = await getBackend().from('providers').update({ is_online: false }).eq('id', provider.id);
        if (error) throw error;
      }
      await load();
    } catch (error) {
      Alert.alert('No se pudo cambiar disponibilidad', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  async function accept(request: RequestRow) {
    if (!provider || !isTestEnvironment) return;
    setBusy(true);
    try {
      const { data, error } = await getBackend().from('service_requests').update({
        provider_id: provider.id,
        status: 'accepted',
        accepted_at: new Date().toISOString(),
      }).eq('id', request.id).eq('status', 'pending').is('provider_id', null).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('Otro proveedor ya aceptó esta solicitud.');
      await load();
    } catch (error) {
      Alert.alert('No se pudo aceptar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  async function advance(request: RequestRow) {
    if (!provider || !isTestEnvironment) return;
    const status = nextStatus[request.status];
    if (!status) return;
    setBusy(true);
    try {
      const { data, error } = await getBackend().from('service_requests').update({
        status,
        ...(status === 'completed' ? { completed_at: new Date().toISOString() } : {}),
      }).eq('id', request.id).eq('provider_id', provider.id).eq('status', request.status).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('El estado de este servicio ya cambió.');
      await load();
    } catch (error) {
      Alert.alert('No se pudo actualizar', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  function navigate(request: RequestRow) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${request.origin_lat},${request.origin_lng}`;
    void Linking.openURL(url);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { setLoading(true); void load(); }} />}>
      <Text style={styles.heading}>Proveedor</Text>
      <Text style={styles.testBanner}>MVP de pruebas · El GPS se actualiza mientras la app está abierta.</Text>
      {loading && <ActivityIndicator color={colors.blue} />}
      {!loading && !provider && <Card><Text style={styles.body}>Esta cuenta aún no tiene un perfil de proveedor. El registro y la aprobación están disponibles en el sistema web actual.</Text></Card>}
      {provider && (
        <Card>
          <Text style={styles.subheading}>{provider.business_name}</Text>
          <Text style={styles.body}>Estado: {provider.status}</Text>
          <Text style={styles.body}>{provider.is_online ? 'En servicio' : 'Fuera de servicio'}</Text>
          <Action title={provider.is_online ? 'Salir de servicio' : 'Entrar en servicio'} onPress={() => { void toggleOnline(); }} disabled={busy || provider.status !== 'approved'} secondary />
        </Card>
      )}
      <Text style={styles.subheading}>Servicios asignados</Text>
      {assigned.length === 0 && <Text style={styles.body}>Sin servicios activos.</Text>}
      {assigned.map((request) => (
        <Card key={request.id}>
          <Text style={styles.subheading}>{services.find((s) => s.type === request.service_type)?.label ?? request.service_type}</Text>
          <Text style={styles.body}>{statusLabel[request.status] ?? request.status}</Text>
          <Text style={styles.body}>Origen: {request.origin_address ?? 'Ubicación GPS'}</Text>
          <Text style={styles.body}>Folio: {request.id.slice(0, 8)}</Text>
          <View style={{ gap: 8 }}>
            <Action title="Abrir ruta" onPress={() => navigate(request)} secondary />
            {nextStatus[request.status] && <Action title={`Cambiar a: ${statusLabel[nextStatus[request.status]!]}`} onPress={() => { void advance(request); }} disabled={busy} />}
          </View>
        </Card>
      ))}
      <Text style={styles.subheading}>Solicitudes cercanas</Text>
      {eligible.length === 0 && <Text style={styles.body}>No hay solicitudes compatibles dentro de tu cobertura.</Text>}
      {eligible.map((request) => (
        <Card key={request.id}>
          <Text style={styles.subheading}>{services.find((s) => s.type === request.service_type)?.label ?? request.service_type}</Text>
          <Text style={styles.body}>{request.notes?.includes('priority=sos') ? 'SOS · Prioridad alta' : 'Solicitud normal'}</Text>
          <Text style={styles.body}>Origen: {request.origin_address ?? 'Ubicación GPS'}</Text>
          <Text style={styles.body}>Folio: {request.id.slice(0, 8)}</Text>
          <Action title="Aceptar solicitud" onPress={() => { void accept(request); }} disabled={busy} />
        </Card>
      ))}
    </ScrollView>
  );
}
