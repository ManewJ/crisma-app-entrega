import React from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';
import { globalStyles } from '../constants/globalStyles';

export default function CustomButton({ title, onPress, loading = false, disabled = false, style, textStyle }) {
  return (
    <Pressable
      style={({ pressed }) => [
        globalStyles.button,
        { opacity: pressed || loading || disabled ? 0.7 : 1 },
        style
      ]}
      onPress={onPress}
      disabled={loading || disabled}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={[globalStyles.buttonText, textStyle]}>{title}</Text>
      )}
    </Pressable>
  );
}

// ao invés de repetirmos o código do botão em cada tela, criamos um componente reutilizável que pode ser facilmente customizado com props. 
// app fica mais limpo, com menos repetição e mais fácil de manter
