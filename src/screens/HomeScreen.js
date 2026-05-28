import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { globalStyles } from '../constants/globalStyles';
import { COLORS } from '../constants/colors';
import { db } from '../services/firebaseConfig';
import { logoutUser } from '../services/authService';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import CustomButton from '../components/CustomButton';

export default function HomeScreen({ route, navigation }) {
  const { userType, userEmail, userName, userId, userTurma } = route.params || {};
  const isCatequista = userType === 'catequista';

  const [temFicha, setTemFicha] = useState(false);
  const [loadingFicha, setLoadingFicha] = useState(true);

  // Estados de frequência do crismando
  const [totalEncontros, setTotalEncontros] = useState(0);
  const [totalPresencas, setTotalPresencas] = useState(0);
  const [totalFaltas, setTotalFaltas] = useState(0);
  const [percentual, setPercentual] = useState(0);
  const [loadingFrequencia, setLoadingFrequencia] = useState(true);

  // Estados do resumo da turma do catequista
  const [totalCrismandos, setTotalCrismandos] = useState(0);
  const [crismandosRisco, setCrismandosRisco] = useState(0);

  const MAX_FALTAS = 10;

  useEffect(() => {
    const carregarDados = async () => {
      try {
        // Verifica se tem ficha
        const docSnap = await getDoc(doc(db, 'users', userId));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTemFicha(!!data.birthDate);
        }

        // Carrega frequência do crismando
        if (!isCatequista) {
          const qPresencas = query(
            collection(db, 'presencas'),
            where('crismandoId', '==', userId)
          );
          const snapPresencas = await getDocs(qPresencas);
          const lista = snapPresencas.docs.map(d => d.data());

          const presentes = lista.filter(p => p.presente).length;
          const faltas = lista.filter(p => !p.presente).length;
          const total = lista.length;
          const pct = total > 0 ? Math.round((presentes / total) * 100) : 0;

          setTotalEncontros(total);
          setTotalPresencas(presentes);
          setTotalFaltas(faltas);
          setPercentual(pct);
        }

        // Carrega resumo da turma do catequista
        if (isCatequista && userTurma) {
          const qCrismandos = query(
            collection(db, 'users'),
            where('role', '==', 'crismando'),
            where('turma', '==', userTurma)
          );
          const snapCrismandos = await getDocs(qCrismandos);
          setTotalCrismandos(snapCrismandos.size);

          // Verifica crismandos em risco (mais de 7 faltas)
          let risco = 0;
          for (const crismando of snapCrismandos.docs) {
            const qFaltas = query(
              collection(db, 'presencas'),
              where('crismandoId', '==', crismando.id),
              where('presente', '==', false)
            );
            const snapFaltas = await getDocs(qFaltas);
            if (snapFaltas.size > 7) risco++;
          }
          setCrismandosRisco(risco);
        }

      } catch (error) {
        console.log('Erro ao carregar dados:', error);
      } finally {
        setLoadingFicha(false);
        setLoadingFrequencia(false);
      }
    };

    if (userId) carregarDados();
    else {
      setLoadingFicha(false);
      setLoadingFrequencia(false);
    }
  }, [userId]);

  const handleLogout = async () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair', style: 'destructive',
          onPress: async () => {
            await logoutUser();
            navigation.replace('Login');
          }
        }
      ]
    );
  };

  const showMissaSchedule = () => {
    Alert.alert(
      '⛪ Horários de Missas',
      '• Paróquia N. Sra. do Rosário (Jaguaribe):\n  Terça a Sábado: 17h | Domingo: 07h e 17h\n\n• Paróquia Mãe Rainha (Bessa):\n  Terça, Quarta e Sexta: 18:30h | Quintas: 19:30 | Sábado: 19h.',
      [{ text: 'Fechar' }]
    );
  };

  const showConfissaoSchedule = () => {
    Alert.alert(
      '🧎 Horários de Confissões',
      '• Terça e Quinta: 15h (Jaguaribe)\n• Terça, Quarta, Sexta e Sábado (após as missas) (Bessa)\n\nOu faça um agendamento direto na secretaria paroquial.',
      [{ text: 'Fechar' }]
    );
  };

  const faltasRestantes = MAX_FALTAS - totalFaltas;
  const statusColor = totalFaltas > 7 ? '#dc3545' : totalFaltas > 5 ? '#ffc107' : '#28a745';
  const statusTexto = totalFaltas > MAX_FALTAS
    ? 'Reprovado por faltas'
    : totalFaltas > 7
    ? 'Atenção: poucas faltas restantes'
    : '✓ Regularizado com a Arquidiocese';

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>

      <View style={styles.header}>
        <Text style={styles.title}>CrismaApp</Text>
        <Text style={styles.subtitle}>Comunidade Arquidiocesana</Text>
      </View>

      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeText}>Olá, {userName}! 👋</Text>
        <Text style={styles.userEmailText}>{userEmail}</Text>
        <Text style={styles.roleText}>
          {isCatequista ? '📖 Catequista' : '😇 Crismando'}
        </Text>
        {userTurma ? (
          <Text style={styles.turmaText}>⛪ Turma: {userTurma}</Text>
        ) : null}
      </View>

      {/* CARD DE FREQUÊNCIA DO CRISMANDO */}
      {!isCatequista && (
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>📉 Sua Frequência</Text>
          {loadingFrequencia ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : totalEncontros === 0 ? (
            <Text style={styles.cardBody}>Nenhum encontro registrado ainda.</Text>
          ) : (
            <>
              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarValue, { width: `${percentual}%`, backgroundColor: statusColor }]} />
              </View>
              <View style={styles.frequenciaRow}>
                <View style={styles.frequenciaItem}>
                  <Text style={styles.frequenciaNumero}>{totalEncontros}</Text>
                  <Text style={styles.frequenciaLabel}>Encontros</Text>
                </View>
                <View style={styles.frequenciaItem}>
                  <Text style={[styles.frequenciaNumero, { color: '#28a745' }]}>{totalPresencas}</Text>
                  <Text style={styles.frequenciaLabel}>Presenças</Text>
                </View>
                <View style={styles.frequenciaItem}>
                  <Text style={[styles.frequenciaNumero, { color: '#dc3545' }]}>{totalFaltas}</Text>
                  <Text style={styles.frequenciaLabel}>Faltas</Text>
                </View>
                <View style={styles.frequenciaItem}>
                  <Text style={[styles.frequenciaNumero, { color: faltasRestantes <= 2 ? '#dc3545' : '#333' }]}>
                    {faltasRestantes < 0 ? 0 : faltasRestantes}
                  </Text>
                  <Text style={styles.frequenciaLabel}>Restam</Text>
                </View>
              </View>
              <Text style={[styles.cardBody, { color: statusColor, fontWeight: 'bold', marginTop: 5 }]}>
                {statusTexto}
              </Text>
            </>
          )}
        </View>
      )}

      {/* CARD DE RESUMO DO CATEQUISTA */}
      {isCatequista && (
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>📊 Resumo da Turma</Text>
          {loadingFrequencia ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Text style={styles.cardBody}>• Turma: {userTurma || 'Não definida'}</Text>
              <Text style={styles.cardBody}>• Horário: Sábados 14:30 às 17:00</Text>
              <Text style={styles.cardBody}>• Total de Crismandos: {totalCrismandos}</Text>
              {crismandosRisco > 0 ? (
                <Text style={[styles.cardBody, { color: '#dc3545', fontWeight: 'bold', marginTop: 5 }]}>
                  ⚠️ Alerta: {crismandosRisco} aluno(s) em risco de reprovação.
                </Text>
              ) : (
                <Text style={[styles.cardBody, { color: '#28a745', fontWeight: 'bold', marginTop: 5 }]}>
                  ✓ Nenhum aluno em risco no momento.
                </Text>
              )}
            </>
          )}
        </View>
      )}

      {/* MENU */}
      <View style={styles.menuSection}>
        <Text style={styles.sectionLabel}>
          {isCatequista ? 'Menu do Catequista' : 'Menu do Crismando'}
        </Text>

        {/* MENU DO CRISMANDO */}
        {!isCatequista && (
          <>
            {loadingFicha ? (
              <ActivityIndicator size="small" color={COLORS.primary} style={{ marginBottom: 12 }} />
            ) : temFicha ? (
              <CustomButton
                title="⚙️ Visualizar / Editar Ficha"
                style={styles.buttonSecondary}
                onPress={() => navigation.navigate('RegisterCrismando', { mode: 'edit', userId })}
              />
            ) : (
              <CustomButton
                title="📝 Iniciar Minha Inscrição"
                onPress={() => navigation.navigate('RegisterCrismando', { mode: 'new', userId })}
              />
            )}
          </>
        )}

        {/* MENU DO CATEQUISTA */}
        {isCatequista && (
          <>
            <CustomButton
              title="✔️ Realizar Chamada Digital"
              style={styles.buttonGreen}
              onPress={() => navigation.navigate('Attendance', { userId, turma: userTurma, userType })}
            />
            <CustomButton
              title="⚙️ Visualizar / Editar Minha Ficha"
              style={styles.buttonSecondary}
              onPress={() => navigation.navigate('RegisterCatequista', { mode: 'edit', userId })}
            />
          </>
        )}

        <CustomButton
          title="🚪 Sair"
          style={styles.buttonRed}
          onPress={handleLogout}
        />
      </View>

      {/* INFORMAÇÕES PAROQUIAIS */}
      <View style={styles.utilitySection}>
        <Text style={styles.sectionLabel}>Informações Paroquiais</Text>
        <View style={styles.row}>
          <CustomButton
            title="⛪ Missas"
            style={styles.utilityButton}
            textStyle={styles.utilityButtonText}
            onPress={showMissaSchedule}
          />
          <CustomButton
            title="🧎 Confissões"
            style={styles.utilityButton}
            textStyle={styles.utilityButtonText}
            onPress={showConfissaoSchedule}
          />
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, padding: 20, backgroundColor: COLORS.background, alignItems: 'center' },
  header: { marginVertical: 20, alignItems: 'center' },
  title: { fontSize: 32, fontWeight: 'bold', color: COLORS.primary },
  subtitle: { fontSize: 16, color: COLORS.text, opacity: 0.7, marginTop: 2 },
  welcomeCard: { width: '100%', padding: 15, backgroundColor: '#fff', borderRadius: 10, marginBottom: 20, borderLeftWidth: 5, borderLeftColor: COLORS.primary, elevation: 2 },
  welcomeText: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  userEmailText: { fontSize: 14, color: '#666', marginTop: 2 },
  roleText: { fontSize: 14, color: COLORS.primary, fontWeight: '600', marginTop: 4 },
  turmaText: { fontSize: 13, color: '#666', marginTop: 2 },
  infoCard: { width: '100%', padding: 20, backgroundColor: '#fff', borderRadius: 10, marginBottom: 25, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  cardBody: { fontSize: 14, color: '#555', marginBottom: 5 },
  progressBarBackground: { width: '100%', height: 10, backgroundColor: '#eee', borderRadius: 5, marginBottom: 10, overflow: 'hidden' },
  progressBarValue: { height: '100%', borderRadius: 5 },
  frequenciaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  frequenciaItem: { alignItems: 'center', flex: 1 },
  frequenciaNumero: { fontSize: 22, fontWeight: 'bold', color: COLORS.text },
  frequenciaLabel: { fontSize: 11, color: '#666', marginTop: 2 },
  menuSection: { width: '100%', marginBottom: 20 },
  sectionLabel: { fontSize: 16, fontWeight: 'bold', color: '#666', marginBottom: 10, alignSelf: 'flex-start' },
  buttonSecondary: { backgroundColor: '#6c757d', marginBottom: 12, marginTop: 0 },
  buttonGreen: { backgroundColor: '#28a745', marginBottom: 12, marginTop: 0 },
  buttonRed: { backgroundColor: '#dc3545', marginBottom: 12, marginTop: 10 },
  utilitySection: { width: '100%', marginTop: 10, marginBottom: 30 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  utilityButton: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e9ecef', marginTop: 0, marginBottom: 0 },
  utilityButtonText: { color: COLORS.text, fontSize: 14 },
});