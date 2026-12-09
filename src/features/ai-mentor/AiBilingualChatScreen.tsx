import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Card } from '../../components/ui/AppPrimitives';
import { useAppTheme } from '../../theme';

export function AiBilingualChatScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState<string[]>([]);

  const handleSend = () => {
    const trimmed = chatText.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, trimmed]);
    setChatText('');
  };

  return (
    <View style={{ flex: 1, padding: spacing.md }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 10 }}>
        <Card
          style={{
            alignSelf: 'flex-end',
            maxWidth: '82%',
            backgroundColor: colors.primary,
            borderWidth: 0,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 11, lineHeight: 18 }}>
            വൈക്കം സത്യാഗ്രഹത്തിന്റെ പ്രധാന നേതാക്കൾ ആരെല്ലാം?
          </Text>
        </Card>

        <Card style={{ maxWidth: '88%', backgroundColor: colors.infoBg, borderColor: colors.infoBorder }}>
          <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>
            ✨ AI • SCERT Class 10 History
          </Text>
          <Text style={{ color: colors.text, fontSize: 11, lineHeight: 18, marginTop: 6 }}>
            ടി.കെ. മാധവൻ, കെ. കേളപ്പൻ, കെ.പി. കേശവമേനോൻ, മന്നത്ത് പത്മനാഭൻ എന്നിവരാണ് പ്രധാന നേതാക്കൾ.
          </Text>
        </Card>

        {messages.map((message, index) => (
          <Card
            key={`${index}-${message}`}
            style={{
              alignSelf: 'flex-end',
              maxWidth: '82%',
              backgroundColor: colors.primary,
              borderWidth: 0,
            }}
          >
            <Text style={{ color: colors.onPrimary, fontSize: 11 }}>{message}</Text>
          </Card>
        ))}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          borderWidth: 2,
          borderColor: colors.cobalt,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          padding: 8,
        }}
      >
        <TextInput
          accessibilityLabel="Ask AI Mentor"
          value={chatText}
          onChangeText={setChatText}
          placeholder="Malayalam or English question"
          placeholderTextColor={colors.secondary}
          onSubmitEditing={handleSend}
          style={{ flex: 1, color: colors.text, fontSize: 11 }}
        />
        <Pressable
          accessibilityRole="button"
          onPress={handleSend}
          style={{
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            justifyContent: 'center',
            paddingHorizontal: 12,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 10, fontWeight: '800' }}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}
