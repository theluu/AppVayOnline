import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/ui/typography';

import type { Photo } from '@/lib/camera';
import { colors, radius } from '@/theme';

export function PhotoBox({
  photo, label, onPress, round,
}: { photo: Photo | null; label: string; onPress: () => void; round?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[styles.box, round && styles.round]} accessibilityLabel={label}>
      {photo ? (
        <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <>
          <Ionicons name="camera-outline" size={36} color={colors.primary} />
          <Text style={styles.label}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 200, borderRadius: radius.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: colors.primarySoft,
    marginBottom: 16,
  },
  round: { width: 240, height: 240, borderRadius: 120, alignSelf: 'center' },
  label: { marginTop: 8, color: colors.primary, fontWeight: '600' },
});
