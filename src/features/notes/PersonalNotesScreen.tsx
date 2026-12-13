import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { generateUuidV4 } from '../../services/secureSessionStorage';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type ServerNote, workspaceApiService } from './services/workspaceApiService';

export function PersonalNotesScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const userId = useAuthStore((state) => state.user?.id ?? 'guest');
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const storageKey = `akhilam_personal_notes_${userId}`;

  const [notes, setNotes] = useState<ServerNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const savingRef = useRef(false);

  const hasUnsavedChanges = title.trim().length > 0 || body.trim().length > 0;
  useHardwareBack(() => {
    if (!hasUnsavedChanges) return false;
    Alert.alert(
      'Discard Unsaved Note?',
      'You have unsaved note content. Leave without saving?',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            if (router.canGoBack()) router.back();
            else router.replace('/C1' as Href);
          },
        },
      ],
    );
    return true;
  }, hasUnsavedChanges);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    try {
      const cached = await AsyncStorage.getItem(storageKey);
      if (cached) {
        const parsed = JSON.parse(cached) as ServerNote[];
        if (Array.isArray(parsed)) setNotes(parsed);
      }
      if (isAuthenticated) {
        const remote = await workspaceApiService.fetchNotes();
        setNotes(remote);
        AsyncStorage.setItem(storageKey, JSON.stringify(remote)).catch(() => undefined);
      }
    } catch {
      // Keep cached notes if offline
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, storageKey]);

  useEffect(() => {
    loadNotes().catch(() => undefined);
  }, [loadNotes]);

  const handleSave = async () => {
    if (savingRef.current || saving) return;
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) {
      setErrorMsg('Please enter both a note title and content.');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setErrorMsg(null);
    const clientUuid = generateUuidV4();
    try {
      const saved = isAuthenticated
        ? await workspaceApiService.saveNote(clientUuid, { title: cleanTitle, body: cleanBody })
        : {
            id: clientUuid,
            title: cleanTitle,
            body: cleanBody,
            updated_at: new Date().toISOString().slice(0, 10),
          };
      const next = [saved, ...notes];
      setNotes(next);
      AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => undefined);
      setTitle('');
      setBody('');
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to save note.');
    } finally {
      setSaving(false);
      savingRef.current = false;
    }
  };

  const handleDelete = async (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => undefined);
    if (isAuthenticated) {
      workspaceApiService.deleteNote(id).catch(() => undefined);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadNotes} />}
    >
      <Card style={{ borderWidth: 1.5, borderColor: colors.cobalt, gap: 8 }}>
        <SectionTitle>Create Personal Note</SectionTitle>
        <TextInput
          accessibilityLabel="Note title"
          value={title}
          onChangeText={(val) => {
            setTitle(val);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Enter note title..."
          placeholderTextColor={colors.secondary}
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: 10,
            color: colors.text,
            fontSize: 12,
          }}
        />
        <TextInput
          accessibilityLabel="Note content"
          value={body}
          onChangeText={(val) => {
            setBody(val);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Write your study note..."
          placeholderTextColor={colors.secondary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: 10,
            color: colors.text,
            fontSize: 12,
            minHeight: 90,
          }}
        />
        {errorMsg ? (
          <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '700' }}>{errorMsg}</Text>
        ) : null}
        <PrimaryButton
          label={saving ? 'Saving...' : 'Save Note'}
          disabled={saving}
          onPress={handleSave}
        />
      </Card>

      {loading && notes.length === 0 ? (
        <LoadingState message="Loading personal notes..." />
      ) : notes.length === 0 ? (
        <EmptyState
          title="No personal notes yet"
          description="Notes you save here are synced to your account and cached locally."
        />
      ) : (
        notes.map((note) => (
          <Card key={note.id} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', flex: 1 }}>{note.title}</Text>
              <Pressable accessibilityRole="button" onPress={() => handleDelete(note.id)}>
                <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '800' }}>Delete</Text>
              </Pressable>
            </View>
            <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18 }}>{note.body}</Text>
            {note.updated_at ? (
              <Text style={{ color: colors.secondary, fontSize: 10 }}>{note.updated_at.slice(0, 10)}</Text>
            ) : null}
          </Card>
        ))
      )}
    </ScrollView>
  );
}
