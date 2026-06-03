import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { globalStyles } from '../constants/globalStyles';
import { COLORS } from '../constants/colors';
import { db } from '../services/firebaseConfig';
import { collection, query, where, getDocs, addDoc, Timestamp } from 'firebase/firestore';

export default function AttendanceScreen({ route, navigation }) {
  const { userId, userType, turma } = route.params || {};

  const [crismandos, setCrismandos] = useState([]);
  const [presencas, setPresencas] = useState({});
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [chamadaFeita, setChamadaFeita] = useState(false);

  const dataHoje = new Date().toLocaleDateString('pt-BR');

  useEffect(() => {
    const carregarCrismandos = async () => {
      try {
        const q = query(
          collection(db, 'users'),
          where('role', '==', 'crismando'),
          where('turma', '==', turma)
        );
        const querySnapshot = await getDocs(q);
        const lista = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setCrismandos(lista);

        // Inicializa todos como presentes
        const presencasIniciais = {};
        lista.forEach(c => { presencasIniciais[c.id] = true; });
        setPresencas(presencasIniciais);

      } catch (error) {
        Alert.alert('Erro', 'Não foi possível carregar os crismandos.');
      } finally {
        setLoading(false);
      }
    };

    if (turma) carregarCrismandos();
    else setLoading(false);
  }, [turma]);

  const togglePresenca = (crismandoId) => {
    setPresencas(prev => ({
      ...prev,
      [crismandoId]: !prev[crismandoId]
    }));
  };

  const handleSalvarChamada = async () => {
    if (crismandos.length === 0) {
      Alert.alert('Atenção', 'Não há crismandos nesta turma para registrar.');
      return;
    }

    Alert.alert(
      'Confirmar Chamada',
      `Deseja salvar a chamada do dia ${dataHoje}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salvar', onPress: async () => {
            try {
              setSalvando(true);

              // Salva uma presença por crismando
              const promises = crismandos.map(crismando =>
                addDoc(collection(db, 'presencas'), {
                  crismandoId: crismando.id,
                  crismandoNome: crismando.fullName,
                  catequistaId: userId,
                  turma: turma,
                  presente: presencas[crismando.id],
                  data: dataHoje,
                  timestamp: Timestamp.now()
                })
              );

              await Promise.all(promises);

              setChamadaFeita(true);
              Alert.alert(
                '✅ Chamada Salva!',
                `Chamada do dia ${dataHoje} registrada com sucesso!`,
                [{ text: 'OK', onPress: () => navigation.goBack() }]
              );

            } catch (error) {
              Alert.alert('Erro', 'Não foi possível salvar a chamada.');
            } finally {
              setSalvando(false);
            }
          }
        }
      ]
    );
  };

  const totalPresentes = Object.values(presencas).filter(Boolean).length;
  const totalFaltas = crismandos.length - totalPresentes;

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12, color: COLORS.text }}>Carregando turma...</Text>
      </View>
    );
  }

  if (!turma) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 18, color: COLORS.text, textAlign: 'center', marginBottom: 20 }}>
          ⚠️ Você ainda não possui uma turma definida.
        </Text>
        <Text style={{ fontSize: 14, color: '#666', textAlign: 'center' }}>
          Acesse "Visualizar / Editar Minha Ficha" e selecione sua turma.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* CABEÇALHO */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📋 Chamada Digital</Text>
        <Text style={styles.headerSubtitle}>Turma: {turma}</Text>
        <Text style={styles.headerData}>📅 {dataHoje} — Sábado 14:30 às 17:00</Text>
      </View>

      {/* RESUMO */}
      <View style={styles.resumoContainer}>
        <View style={styles.resumoItem}>
          <Text style={styles.resumoNumero}>{crismandos.length}</Text>
          <Text style={styles.resumoLabel}>Total</Text>
        </View>
        <View style={[styles.resumoItem, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#eee' }]}>
          <Text style={[styles.resumoNumero, { color: '#28a745' }]}>{totalPresentes}</Text>
          <Text style={styles.resumoLabel}>Presentes</Text>
        </View>
        <View style={styles.resumoItem}>
          <Text style={[styles.resumoNumero, { color: '#dc3545' }]}>{totalFaltas}</Text>
          <Text style={styles.resumoLabel}>Faltas</Text>
        </View>
      </View>

      {/* LISTA DE CRISMANDOS */}
      {crismandos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>😕 Nenhum crismando encontrado nesta turma.</Text>
          <Text style={styles.emptySubText}>Verifique se os crismandos selecionaram a turma "{turma}" no cadastro.</Text>
        </View>
      ) : (
        <FlatList
          data={crismandos}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.crismandoCard, presencas[item.id] ? styles.cardPresente : styles.cardFalta]}
              onPress={() => togglePresenca(item.id)}
            >
              <View style={styles.crismandoInfo}>
                <Text style={styles.crismandoNome}>{item.fullName}</Text>
                <Text style={styles.crismandoEmail}>{item.email}</Text>
              </View>
              <View style={[styles.statusBadge, presencas[item.id] ? styles.badgePresente : styles.badgeFalta]}>
                <Text style={styles.statusText}>
                  {presencas[item.id] ? '✅ Presente' : '❌ Falta'}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}

      {/* BOTÃO SALVAR */}
      <Pressable
        style={({ pressed }) => [
          styles.botaoSalvar,
          { opacity: pressed || salvando || chamadaFeita ? 0.7 : 1 },
          chamadaFeita && { backgroundColor: '#28a745' }
        ]}
        onPress={handleSalvarChamada}
        disabled={salvando || chamadaFeita}
      >
        {salvando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botaoSalvarText}>
            {chamadaFeita ? '✅ Chamada Registrada' : '💾 Salvar Chamada'}
          </Text>
        )}
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primary, padding: 20, alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 16, color: '#fff', opacity: 0.9, marginTop: 4 },
  headerData: { fontSize: 13, color: '#fff', opacity: 0.8, marginTop: 4 },
  resumoContainer: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 10, elevation: 2, padding: 15 },
  resumoItem: { flex: 1, alignItems: 'center' },
  resumoNumero: { fontSize: 28, fontWeight: 'bold', color: COLORS.text },
  resumoLabel: { fontSize: 12, color: '#666', marginTop: 2 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  emptyText: { fontSize: 16, color: COLORS.text, textAlign: 'center', marginBottom: 10 },
  emptySubText: { fontSize: 13, color: '#666', textAlign: 'center' },
  crismandoCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginTop: 10, padding: 15, borderRadius: 10, elevation: 1 },
  cardPresente: { backgroundColor: '#f0fff4', borderLeftWidth: 4, borderLeftColor: '#28a745' },
  cardFalta: { backgroundColor: '#fff5f5', borderLeftWidth: 4, borderLeftColor: '#dc3545' },
  crismandoInfo: { flex: 1 },
  crismandoNome: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  crismandoEmail: { fontSize: 12, color: '#666', marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgePresente: { backgroundColor: '#d4edda' },
  badgeFalta: { backgroundColor: '#f8d7da' },
  statusText: { fontSize: 13, fontWeight: '600' },
  botaoSalvar: { backgroundColor: COLORS.primary, margin: 16, padding: 16, borderRadius: 10, alignItems: 'center', elevation: 2 },
  botaoSalvarText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});