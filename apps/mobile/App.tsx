import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { Session } from '@supabase/supabase-js';
import { Action, colors, styles } from './src/components/Ui';
import { backend, isConfigured, isTestEnvironment } from './src/lib/backend';
import { AuthScreen } from './src/screens/AuthScreen';
import { ClientScreen } from './src/screens/ClientScreen';
import { ProviderScreen } from './src/screens/ProviderScreen';

type Role = 'cliente' | 'proveedor' | 'admin' | 'agente' | 'super_admin';

function LibraApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [activeRole, setActiveRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!backend) { setLoading(false); return; }
    const sb = backend;
    let alive = true;
    async function setCurrent(next: Session | null) {
      if (!alive) return;
      setSession(next);
      if (!next) {
        setRoles([]);
        setActiveRole(null);
        setLoading(false);
        return;
      }
      const { data, error } = await sb.from('user_roles').select('role').eq('user_id', next.user.id);
      if (!alive) return;
      if (error) Alert.alert('No pudimos consultar tu rol', error.message);
      const available = (data ?? []).map((item) => item.role as Role);
      setRoles(available);
      setActiveRole((current) => current && available.includes(current) ? current : available.includes('cliente') ? 'cliente' : available[0] ?? null);
      setLoading(false);
    }
    const { data: listener } = sb.auth.onAuthStateChange((_event, next) => {
      setTimeout(() => { void setCurrent(next); }, 0);
    });
    void sb.auth.getSession().then(({ data }) => setCurrent(data.session));
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  if (!isConfigured) {
    return (
      <View style={[styles.content, { flex: 1, justifyContent: 'center' }]}>
        <Text style={styles.heading}>Libra</Text>
        <Text style={styles.body}>Para iniciar, configura un proyecto Supabase de pruebas separado en apps/mobile/.env.local siguiendo el README. El proyecto actual de Lovable está bloqueado en esta fase.</Text>
      </View>
    );
  }

  if (loading) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={colors.blue} /></View>;
  if (!session) return <AuthScreen />;

  return (
    <View style={styles.page}>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, gap: 8, backgroundColor: '#FFFFFF' }}>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <Text style={{ color: colors.ink, fontSize: 20, fontWeight: '800' }}>Libra</Text>
          <Text onPress={() => { void backend?.auth.signOut(); }} style={{ color: colors.blue, fontWeight: '700' }}>Salir</Text>
        </View>
        {roles.includes('cliente') && roles.includes('proveedor') && (
          <View style={styles.row}>
            <View style={{ flex: 1 }}><Action title="Cliente" onPress={() => setActiveRole('cliente')} secondary={activeRole !== 'cliente'} /></View>
            <View style={{ flex: 1 }}><Action title="Proveedor" onPress={() => setActiveRole('proveedor')} secondary={activeRole !== 'proveedor'} /></View>
          </View>
        )}
      </View>
      {!isTestEnvironment ? (
        <View style={styles.content}><Text style={styles.body}>La migración móvil todavía requiere validación operativa. Configura el entorno de desarrollo para hacer pruebas.</Text></View>
      ) : activeRole === 'cliente' ? (
        <ClientScreen userId={session.user.id} />
      ) : activeRole === 'proveedor' ? (
        <ProviderScreen userId={session.user.id} />
      ) : (
        <View style={styles.content}><Text style={styles.body}>Esta cuenta no tiene rol móvil de cliente o proveedor. El panel administrativo sigue disponible en la aplicación web actual.</Text></View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.page}>
        <LibraApp />
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
