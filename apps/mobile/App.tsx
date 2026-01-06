import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [healthText, setHealthText] = useState<string>('');

  const checkHealth = async () => {
    try {
      const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';
      const res = await fetch(`${baseUrl}/health`);
      const data = await res.json();
      setHealthText(`API: ${data?.status ?? 'unknown'}`);
    } catch (e) {
      setHealthText('API: error (check base URL / network)');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MedConnect</Text>
      <Button title="Check API health" onPress={checkHealth} />
      {healthText ? <Text style={styles.health}>{healthText}</Text> : null}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    marginBottom: 16,
  },
  health: {
    marginTop: 12,
  },
});
