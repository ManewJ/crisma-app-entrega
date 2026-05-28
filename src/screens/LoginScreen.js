import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, Pressable, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { globalStyles } from '../constants/globalStyles';
import { COLORS } from '../constants/colors';
import { loginUser } from '../services/authService';
import { useFocusEffect } from '@react-navigation/native';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState('crismando');
    const [loading, setLoading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            setEmail('');
            setPassword('');
            setSelectedRole('crismando');
        }, [])
    );

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Atenção', 'Por favor, preencha o e-mail e a senha.');
            return;
        }

        try {
            setLoading(true);
            const { user, profile } = await loginUser(email.trim().toLowerCase(), password);

            if (profile.role !== selectedRole) {
                Alert.alert(
                    'Perfil incorreto',
                    `Esta conta é do tipo "${profile.role}". Por favor, selecione o perfil correto.`
                );
                return;
            }

            navigation.replace('Home', {
                userType: profile.role,
                userEmail: user.email,
                userName: profile.fullName || email.split('@')[0],
                userId: user.uid,
                userTurma: profile.turma || ''
            });

        } catch (error) {
            let mensagem = 'Erro ao fazer login. Tente novamente.';
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                mensagem = 'E-mail ou senha incorretos.';
            } else if (error.code === 'auth/invalid-email') {
                mensagem = 'E-mail inválido.';
            } else if (error.code === 'auth/too-many-requests') {
                mensagem = 'Muitas tentativas. Tente novamente mais tarde.';
            }
            Alert.alert('Erro', mensagem);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1, backgroundColor: COLORS.background }}
        >
            <ScrollView contentContainerStyle={globalStyles.scrollContainer} keyboardShouldPersistTaps="handled">
                <View style={{ padding: 20, alignItems: 'center' }}>

                    <Image
                        source={require('../../assets/logo01.png')}
                        style={styles.logo}
                        resizeMode="cover"
                    />

                    <Text style={[globalStyles.titleLarge, { marginBottom: 30 }]}>CrismaApp</Text>

                    <View style={globalStyles.selectorContainer}>
                        <Pressable
                            style={({ pressed }) => [
                                globalStyles.selectorButton,
                                selectedRole === 'crismando' && globalStyles.selectorButtonActive,
                                pressed && { opacity: 0.8 }
                            ]}
                            onPress={() => setSelectedRole('crismando')}
                        >
                            <Text style={[globalStyles.selectorText, selectedRole === 'crismando' && globalStyles.selectorTextActive]}>
                                😇 Crismando
                            </Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                globalStyles.selectorButton,
                                selectedRole === 'catequista' && globalStyles.selectorButtonActive,
                                pressed && { opacity: 0.8 }
                            ]}
                            onPress={() => setSelectedRole('catequista')}
                        >
                            <Text style={[globalStyles.selectorText, selectedRole === 'catequista' && globalStyles.selectorTextActive]}>
                                📖 Catequista
                            </Text>
                        </Pressable>
                    </View>

                    <TextInput
                        style={[globalStyles.input, { width: '100%' }]}
                        placeholder="Email"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                        placeholderTextColor={COLORS.placeholder}
                    />

                    <TextInput
                        style={[globalStyles.input, { width: '100%' }]}
                        placeholder="Senha"
                        secureTextEntry={true}
                        value={password}
                        onChangeText={setPassword}
                        placeholderTextColor={COLORS.placeholder}
                    />

                    <Pressable
                        style={({ pressed }) => [
                            globalStyles.button,
                            { backgroundColor: pressed ? '#0056b3' : COLORS.primary },
                            loading && { opacity: 0.7 },
                            { marginTop: 10, marginBottom: 0 }
                        ]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={globalStyles.buttonText}>
                                Entrar como {selectedRole === 'catequista' ? 'Catequista' : 'Crismando'}
                            </Text>
                        )}
                    </Pressable>

                    <Pressable
                        onPress={() => navigation.navigate(selectedRole === 'catequista' ? 'RegisterCatequista' : 'RegisterCrismando')}
                        style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                    >
                        <Text style={styles.linkText}>
                            {selectedRole === 'catequista'
                                ? 'Nova inscrição de Catequista'
                                : 'Nova inscrição de Crismando'
                            }
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = {
    logo: {
        width: 110,
        height: 110,
        borderRadius: 55,
        marginBottom: 20,
        borderWidth: 2,
        borderColor: COLORS.primary
    },
    linkText: {
        color: COLORS.primary,
        textAlign: 'center',
        marginTop: 25,
        fontSize: 16,
        fontWeight: '500',
    },
};