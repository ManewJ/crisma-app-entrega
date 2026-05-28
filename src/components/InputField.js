import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { globalStyles } from '../constants/globalStyles';
import { COLORS } from '../constants/colors';

export default function InputField({ label, style, ...props }) {
  return (
    <View>
      {label && <Text style={globalStyles.label}>{label}</Text>}
      <TextInput
        style={[globalStyles.input, style]}
        placeholderTextColor={COLORS.placeholder}
        {...props}
      />
    </View>
  );
}

// visualmente para o usuário a  tela continua igual. A diferença é no código!
// Código fica mais limpo e legível, menos repetição e se quiser o estilo de todos os inputs do app, muda em lugar só 