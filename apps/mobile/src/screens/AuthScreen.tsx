import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput } from 'react-native';
import { Action, Card, colors, styles } from '../components/Ui';
import { getBackend } from '../lib/backend';

export function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || password.length < 6 || (registering && !name.trim())) {
      Alert.alert('Revisa los datos', 'Escribe tu correo, una contraseña de al menos 6 caracteres y tu nombre si vas a registrarte.');
      return;
    }
    setBusy(true);
    try {
      const sb = getBackend();
      if (registering) {
        const { data, error } = await sb.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { full_name: name.trim(), role: 'cliente' } },
        });
        if (error) throw error;
        if (!data.session) Alert.alert('Revisa tu correo', 'Confirma tu cuenta antes de iniciar sesión.');
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) throw error;
      }
    } catch (error) {
      Alert.alert('No se pudo acceder', error instanceof Error ? error.message : 'Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Libra</Text>
        <Text style={styles.body}>Asistencia vial desde tu celular</Text>
        <Card>
          <Text style={styles.subheading}>{registering ? 'Crear cuenta de cliente' : 'Iniciar sesión'}</Text>
          {registering && (
            <TextInput style={styles.input} placeholder="Nombre completo" placeholderTextColor={colors.muted} value={name} onChangeText={setName} autoComplete="name" />
          )}
          <TextInput style={styles.input} placeholder="Correo" placeholderTextColor={colors.muted} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor={colors.muted} value={password} onChangeText={setPassword} secureTextEntry autoComplete={registering ? 'new-password' : 'current-password'} />
          {busy ? <ActivityIndicator color={colors.blue} /> : <Action title={registering ? 'Crear cuenta' : 'Entrar'} onPress={submit} />}
          <Action title={registering ? 'Ya tengo cuenta' : 'Crear cuenta de cliente'} onPress={() => setRegistering(!registering)} secondary disabled={busy} />
        </Card>
        <Text style={styles.testBanner}>Entorno de pruebas: registra y usa solo cuentas de prueba.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
