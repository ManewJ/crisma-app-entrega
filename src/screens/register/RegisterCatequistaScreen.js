import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform, Switch, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { globalStyles } from '../../constants/globalStyles';
import { registerUser } from '../../services/authService';
import { db } from '../../services/firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import CustomButton from '../../components/CustomButton';
import InputField from '../../components/InputField';

export default function RegisterCatequistaScreen({ route, navigation }) {
  const { mode, userId } = route.params || { mode: 'new' };
  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(mode === 'edit');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [bairro, setBairro] = useState('');
  const [participaGrupo, setParticipaGrupo] = useState(false);
  const [qualGrupo, setQualGrupo] = useState('');
  const [anoCrisma, setAnoCrisma] = useState('');
  const [motivacaoCatequista, setMotivacaoCatequista] = useState('');
  const [turma, setTurma] = useState('');

  const turmas = ['Santo Antonio', 'Santa Faustina', 'Sao Carlos Acutis'];

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'users', userId));
        if (docSnap.exists()) {
          const d = docSnap.data();
          setEmail(d.email || '');
          setFullName(d.fullName || '');
          setBirthDate(d.birthDate || '');
          setWhatsapp(d.whatsapp || '');
          setAddress(d.address || '');
          setBairro(d.bairro || '');
          setParticipaGrupo(d.participaGrupo || false);
          setQualGrupo(d.qualGrupo || '');
          setAnoCrisma(d.anoCrisma || '');
          setMotivacaoCatequista(d.motivacaoCatequista || '');
          setTurma(d.turma || '');
        }
      } catch (error) {
        Alert.alert('Erro', 'Nao foi possivel carregar os dados.');
      } finally {
        setLoadingDados(false);
      }
    };

    if (mode === 'edit' && userId) carregarDados();
  }, [mode, userId]);

  const handleDateChange = (text) => {
    let cleaned = text.replace(/\D/g, '');
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);
    let formatted = cleaned;
    if (cleaned.length > 2) formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    if (cleaned.length > 4) formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4)}`;
    setBirthDate(formatted);
  };

  const handleSalvar = async () => {
    if (!fullName.trim()) { Alert.alert('Campo Obrigatorio', 'Preencha o Nome Completo.'); return; }
    if (!turma) { Alert.alert('Campo Obrigatorio', 'Selecione sua turma.'); return; }

    try {
      setLoading(true);
      const extraData = {
        fullName, birthDate, whatsapp, address, bairro,
        participaGrupo, qualGrupo, anoCrisma, motivacaoCatequista, turma
      };

      if (mode === 'edit') {
        await updateDoc(doc(db, 'users', userId), extraData);
        Alert.alert('Sucesso', 'Ficha atualizada com sucesso!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        if (!email.trim()) { Alert.alert('Campo Obrigatorio', 'Preencha o E-mail.'); return; }
        if (password.length < 6) { Alert.alert('Senha fraca', 'Minimo 6 caracteres.'); return; }
        if (password !== confirmPassword) { Alert.alert('Senhas diferentes', 'As senhas nao coincidem.'); return; }
        await registerUser(email.trim().toLowerCase(), password, 'catequista', extraData);
        Alert.alert('Cadastro Realizado!', 'Sua conta foi criada! Faca o login.', [{ text: 'OK', onPress: () => navigation.navigate('Login') }]);
      }
    } catch (error) {
      let mensagem = 'Erro ao salvar. Tente novamente.';
      if (error.code === 'auth/email-already-in-use') mensagem = 'E-mail ja cadastrado.';
      else if (error.code === 'auth/invalid-email') mensagem = 'E-mail invalido.';
      else if (error.code === 'auth/weak-password') mensagem = 'Senha muito fraca.';
      Alert.alert('Erro', mensagem);
    } finally {
      setLoading(false);
    }
  };

  if (loadingDados) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>Carregando sua ficha...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={globalStyles.container}>
        <Text style={globalStyles.title}>
          {mode === 'edit' ? 'Visualizar / Editar Ficha' : 'Cadastro de Catequista'}
        </Text>
        <Text style={globalStyles.subtitle}>Ciclo 2026 e 2027</Text>

        <Text style={globalStyles.sectionTitle}>Dados de Acesso</Text>

        {mode === 'new' && (
          <>
            <InputField label="E-mail *" placeholder="seuemail@provedor.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <InputField label="Senha * (minimo 6 caracteres)" placeholder="Crie uma senha" value={password} onChangeText={setPassword} secureTextEntry />
            <InputField label="Confirmar Senha *" placeholder="Repita a senha" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
          </>
        )}

        {mode === 'edit' && (
          <>
            <Text style={globalStyles.label}>E-mail</Text>
            <InputField value={email} editable={false} style={globalStyles.inputDisabled} />
          </>
        )}

        <Text style={globalStyles.sectionTitle}>Dados Pessoais</Text>
        <InputField label="Nome Completo *" placeholder="Seu nome completo" value={fullName} onChangeText={setFullName} />
        <InputField label="Data de Nascimento" placeholder="dd/mm/aaaa" keyboardType="numeric" value={birthDate} onChangeText={handleDateChange} maxLength={10} />
        <InputField label="WhatsApp *" placeholder="(83) 9..." value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />
        <InputField label="Endereco (Rua e Nr)" placeholder="Sua rua e numero" value={address} onChangeText={setAddress} />
        <InputField label="Bairro" placeholder="Seu bairro" value={bairro} onChangeText={setBairro} />

        <Text style={globalStyles.sectionTitle}>Informacoes do Catequista</Text>

        <View style={globalStyles.switchContainer}>
          <Text style={globalStyles.label}>Participa/participou de algum grupo na igreja?</Text>
          <Switch value={participaGrupo} onValueChange={setParticipaGrupo} />
        </View>

        {participaGrupo && (
          <InputField label="Qual grupo?" placeholder="Ex: Jovens, Coral, Liturgia..." value={qualGrupo} onChangeText={setQualGrupo} />
        )}

        <InputField label="Em que ano se crismou?" placeholder="Ex: 2018" value={anoCrisma} onChangeText={setAnoCrisma} keyboardType="numeric" maxLength={4} />
        <InputField label="Por que escolheu ser catequista?" placeholder="Conte-nos sua motivacao..." value={motivacaoCatequista} onChangeText={setMotivacaoCatequista} multiline style={globalStyles.textArea} />

        <Text style={globalStyles.sectionTitle}>Turma</Text>
        <Text style={globalStyles.label}>Selecione sua Turma *</Text>
        <View style={styles.turmaContainer}>
          {turmas.map((t) => (
            <Pressable
              key={t}
              style={[styles.turmaButton, turma === t && styles.turmaButtonActive]}
              onPress={() => setTurma(t)}
            >
              <Text style={[styles.turmaText, turma === t && styles.turmaTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        <CustomButton
          title={mode === 'edit' ? 'Salvar Alteracoes' : 'Cadastrar como Catequista'}
          onPress={handleSalvar}
          loading={loading}
        />

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  turmaContainer: { width: '100%', marginBottom: 20 },
  turmaButton: { padding: 14, borderRadius: 8, borderWidth: 1, borderColor: '#ccc', marginBottom: 10, alignItems: 'center', backgroundColor: '#f9f9f9' },
  turmaButtonActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  turmaText: { fontSize: 15, fontWeight: '600', color: '#666' },
  turmaTextActive: { color: '#fff', fontWeight: 'bold' },
});