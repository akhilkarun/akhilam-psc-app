import { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ImageOff,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react-native';
import { Card } from '../../../components/ui/AppPrimitives';
import { useAppTheme } from '../../../theme';
import type { StudyMaterialContentBlock } from '../../pyq/services/studyMaterialsApiService';

function stripTags(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function asString(val: unknown): string {
  return typeof val === 'string' ? val : '';
}

function splitLines(raw: unknown): string[] {
  return stripTags(raw)
    .split('\n')
    .map((line) => line.replace(/^[•\-\*]\s*/, '').trim())
    .filter(Boolean);
}

function SafeImage({
  uri,
  alt,
  style,
  onPress,
}: {
  uri?: string | null;
  alt?: string;
  style?: object;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View
        style={[
          styles.imageFallback,
          { backgroundColor: colors.slate100, borderColor: colors.border },
          style,
        ]}
      >
        <ImageOff size={20} color={colors.secondary} />
        {alt ? (
          <Text style={{ color: colors.secondary, fontSize: 11, textAlign: 'center' }}>
            {alt}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <Pressable accessibilityRole="imagebutton" accessibilityLabel={alt || 'Open image preview'} onPress={onPress}>
      <Image
        source={{ uri }}
        accessibilityLabel={alt}
        resizeMode="cover"
        onError={() => setFailed(true)}
        style={[styles.imageBase, style]}
      />
    </Pressable>
  );
}

function QaBlockCard({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const { colors, radius } = useAppTheme();
  const [open, setOpen] = useState(false);

  return (
    <Card style={{ gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen((v) => !v)}
        style={styles.qaHeader}
      >
        <HelpCircle size={18} color={colors.primary} />
        <Text style={{ flex: 1, color: colors.text, fontSize: 13.5, fontWeight: '800', lineHeight: 20 }}>
          {question}
        </Text>
        {open ? (
          <ChevronUp size={18} color={colors.secondary} />
        ) : (
          <ChevronDown size={18} color={colors.secondary} />
        )}
      </Pressable>
      {open ? (
        <View style={{ backgroundColor: colors.infoBg, borderRadius: radius.md, padding: 12 }}>
          <Text style={{ color: colors.text, fontSize: 13, lineHeight: 20 }}>{answer}</Text>
        </View>
      ) : (
        <Text style={{ color: colors.primary, fontSize: 11.5, fontWeight: '700' }}>
          Tap to show answer
        </Text>
      )}
    </Card>
  );
}

export function StudyMaterialBlockRenderer({
  blocks,
}: {
  blocks: StudyMaterialContentBlock[];
}) {
  const { colors, dark, radius, spacing } = useAppTheme();
  const [zoomImage, setZoomImage] = useState<{ uri: string; caption?: string } | null>(null);

  return (
    <View style={{ gap: spacing.md }}>
      {blocks.map((block) => {
        const c = block.content ?? {};
        const key = block.id;

        switch (block.type) {
          case 'heading': {
            const level = Number(c.level ?? 2);
            const fontSize = level === 1 ? 20 : level === 3 ? 15 : level === 4 ? 14 : 17;
            return (
              <Text
                key={key}
                style={{
                  color: colors.primary,
                  fontSize,
                  fontWeight: '900',
                  lineHeight: fontSize + 7,
                  marginTop: 4,
                }}
              >
                {stripTags(c.text)}
              </Text>
            );
          }

          case 'paragraph': {
            const text = stripTags(c.text);
            if (!text) return null;
            return (
              <Card key={key}>
                <Text style={{ color: colors.text, fontSize: 13.5, lineHeight: 22 }}>
                  {text}
                </Text>
              </Card>
            );
          }

          case 'fact_box':
          case 'remember_psc': {
            const isRemember = block.type === 'remember_psc';
            const title =
              stripTags(c.title) || (isRemember ? 'Remember for PSC' : 'Important Fact');
            const bg = isRemember
              ? dark
                ? colors.warningBg
                : '#FFFBEB'
              : dark
                ? colors.infoBg
                : '#EFF6FF';
            const accent = isRemember ? colors.amber : colors.primary;
            return (
              <View
                key={key}
                style={[
                  styles.calloutBox,
                  {
                    backgroundColor: bg,
                    borderLeftColor: accent,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {isRemember ? (
                    <Sparkles size={15} color={accent} />
                  ) : (
                    <Lightbulb size={15} color={accent} />
                  )}
                  <Text style={{ color: accent, fontSize: 11.5, fontWeight: '900', textTransform: 'uppercase' }}>
                    {title}
                  </Text>
                </View>
                <Text style={{ color: colors.text, fontSize: 13, lineHeight: 20 }}>
                  {stripTags(c.text)}
                </Text>
              </View>
            );
          }

          case 'quote': {
            return (
              <View
                key={key}
                style={[
                  styles.quoteBox,
                  {
                    backgroundColor: colors.surface,
                    borderLeftColor: colors.saffron,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <Text style={{ color: colors.text, fontSize: 13.5, fontStyle: 'italic', lineHeight: 21 }}>
                  “{stripTags(c.text)}”
                </Text>
                {c.author ? (
                  <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '700' }}>
                    — {stripTags(c.author)}
                  </Text>
                ) : null}
              </View>
            );
          }

          case 'divider':
            return (
              <View
                key={key}
                style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }}
              />
            );

          case 'bullet_list':
          case 'numbered_list': {
            const items = splitLines(c.items_text);
            const ordered = block.type === 'numbered_list';
            return (
              <Card key={key} style={{ gap: 8 }}>
                {c.title ? (
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    {stripTags(c.title)}
                  </Text>
                ) : null}
                {items.map((item, idx) => (
                  <View key={`${key}-${idx}`} style={styles.listRow}>
                    <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '800', width: 20 }}>
                      {ordered ? `${idx + 1}.` : '•'}
                    </Text>
                    <Text style={{ flex: 1, color: colors.text, fontSize: 13, lineHeight: 20 }}>
                      {item}
                    </Text>
                  </View>
                ))}
              </Card>
            );
          }

          case 'image':
          case 'image_caption':
          case 'full_width_image':
          case 'gallery': {
            const caption = stripTags(c.caption);
            const credit = stripTags(c.credit);
            return (
              <Card key={key} style={{ gap: 8, padding: block.type === 'full_width_image' ? 8 : spacing.lg }}>
                <SafeImage
                  uri={block.media_url}
                  alt={asString(c.alt) || caption}
                  style={{ width: '100%', height: 220, borderRadius: radius.md }}
                  onPress={
                    block.media_url
                      ? () => setZoomImage({ uri: block.media_url!, caption: caption || credit })
                      : undefined
                  }
                />
                {caption ? (
                  <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600' }}>
                    {caption}
                  </Text>
                ) : null}
                {credit ? (
                  <Text style={{ color: colors.secondary, fontSize: 10.5 }}>
                    Source: {credit}
                  </Text>
                ) : null}
              </Card>
            );
          }

          case 'two_column_image_text': {
            const imageRight = c.image_position === 'right';
            return (
              <Card key={key} style={{ gap: 10 }}>
                {c.title ? (
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    {stripTags(c.title)}
                  </Text>
                ) : null}
                <View style={{ flexDirection: imageRight ? 'row-reverse' : 'row', gap: 12, alignItems: 'flex-start' }}>
                  <SafeImage
                    uri={block.media_url}
                    alt={asString(c.alt) || asString(c.title)}
                    style={{ width: 112, height: 112, borderRadius: radius.md }}
                    onPress={
                      block.media_url
                        ? () => setZoomImage({ uri: block.media_url!, caption: stripTags(c.caption || c.title) })
                        : undefined
                    }
                  />
                  <Text style={{ flex: 1, color: colors.text, fontSize: 13, lineHeight: 20 }}>
                    {stripTags(c.text)}
                  </Text>
                </View>
                {c.caption ? (
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{stripTags(c.caption)}</Text>
                ) : null}
              </Card>
            );
          }

          case 'personality_profile': {
            const contributions = splitLines(c.contributions_text);
            return (
              <Card key={key} style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <SafeImage
                    uri={block.media_url}
                    alt={stripTags(c.name)}
                    style={{ width: 84, height: 84, borderRadius: 16 }}
                    onPress={
                      block.media_url
                        ? () => setZoomImage({ uri: block.media_url!, caption: stripTags(c.name) })
                        : undefined
                    }
                  />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900', textTransform: 'uppercase' }}>
                      Key Personality
                    </Text>
                    <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>
                      {stripTags(c.name)}
                    </Text>
                    {c.lifespan ? (
                      <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '600' }}>
                        {stripTags(c.lifespan)}
                      </Text>
                    ) : null}
                  </View>
                </View>
                {c.description ? (
                  <Text style={{ color: colors.text, fontSize: 13, lineHeight: 20 }}>
                    {stripTags(c.description)}
                  </Text>
                ) : null}
                {contributions.length > 0 ? (
                  <View style={{ gap: 4 }}>
                    <Text style={{ color: colors.primary, fontSize: 11.5, fontWeight: '800' }}>
                      Key Contributions
                    </Text>
                    {contributions.map((item, idx) => (
                      <Text key={`${key}-c-${idx}`} style={{ color: colors.text, fontSize: 12.5, lineHeight: 19 }}>
                        • {item}
                      </Text>
                    ))}
                  </View>
                ) : null}
                {c.movements ? (
                  <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                    <Text style={{ fontWeight: '800', color: colors.text }}>Movements: </Text>
                    {stripTags(c.movements)}
                  </Text>
                ) : null}
              </Card>
            );
          }

          case 'timeline': {
            const events = Array.isArray(c.events) ? (c.events as Array<Record<string, unknown>>) : [];
            return (
              <Card key={key} style={{ gap: 10 }}>
                {c.title ? (
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    {stripTags(c.title)}
                  </Text>
                ) : null}
                {events.map((ev, idx) => (
                  <View key={`${key}-ev-${idx}`} style={styles.timelineRow}>
                    <View style={styles.timelineRail}>
                      <View style={[styles.timelineDot, { backgroundColor: colors.primary }]} />
                      {idx < events.length - 1 ? (
                        <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />
                      ) : null}
                    </View>
                    <View style={{ flex: 1, paddingBottom: 12 }}>
                      <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '900' }}>
                        {stripTags(ev.date)}
                        {ev.title ? ` — ${stripTags(ev.title)}` : ''}
                      </Text>
                      {ev.description ? (
                        <Text style={{ color: colors.text, fontSize: 12.5, lineHeight: 19, marginTop: 2 }}>
                          {stripTags(ev.description)}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </Card>
            );
          }

          case 'important_dates': {
            const dates = Array.isArray(c.dates) ? (c.dates as Array<Record<string, unknown>>) : [];
            return (
              <Card key={key} style={{ gap: 8 }}>
                {c.title ? (
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    {stripTags(c.title)}
                  </Text>
                ) : null}
                {dates.map((dt, idx) => (
                  <View key={`${key}-dt-${idx}`} style={[styles.dateRow, { borderColor: colors.border }]}>
                    <View style={[styles.dateBadge, { backgroundColor: colors.infoBg }]}>
                      <Text style={{ color: colors.primary, fontSize: 11.5, fontWeight: '800' }}>
                        {stripTags(dt.date)}
                      </Text>
                    </View>
                    <Text style={{ flex: 1, color: colors.text, fontSize: 12.5, lineHeight: 19 }}>
                      {stripTags(dt.event)}
                    </Text>
                  </View>
                ))}
              </Card>
            );
          }

          case 'comparison_table': {
            const headers = Array.isArray(c.headers) ? (c.headers as unknown[]) : [];
            const rows = Array.isArray(c.rows) ? (c.rows as Array<unknown[]>) : [];
            return (
              <Card key={key} style={{ gap: 8 }}>
                {c.title ? (
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    {stripTags(c.title)}
                  </Text>
                ) : null}
                <ScrollView horizontal showsHorizontalScrollIndicator>
                  <View style={{ minWidth: 300 }}>
                    <View style={[styles.tableRow, { backgroundColor: colors.infoBg, borderColor: colors.border }]}>
                      {headers.map((h, hIdx) => (
                        <Text key={`${key}-h-${hIdx}`} style={[styles.tableCell, { color: colors.primary, fontWeight: '800' }]}>
                          {stripTags(h)}
                        </Text>
                      ))}
                    </View>
                    {rows.map((row, rIdx) => (
                      <View key={`${key}-r-${rIdx}`} style={[styles.tableRow, { borderColor: colors.border }]}>
                        {row.map((cell, cIdx) => (
                          <Text key={`${key}-r-${rIdx}-c-${cIdx}`} style={[styles.tableCell, { color: colors.text }]}>
                            {stripTags(cell)}
                          </Text>
                        ))}
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </Card>
            );
          }

          case 'qa_block':
            return (
              <QaBlockCard
                key={key}
                question={stripTags(c.question)}
                answer={stripTags(c.answer)}
              />
            );

          case 'pdf_attachment':
            return (
              <Card key={key} style={{ backgroundColor: colors.infoBg, borderColor: colors.infoBorder, gap: 4 }}>
                <Text style={{ color: colors.primary, fontSize: 12.5, fontWeight: '800' }}>
                  {stripTags(c.label) || 'Attached PDF Document'}
                </Text>
                {c.note ? (
                  <Text style={{ color: colors.secondary, fontSize: 12 }}>{stripTags(c.note)}</Text>
                ) : null}
              </Card>
            );

          default: {
            const fallback = stripTags(c.text);
            if (!fallback) return null;
            return (
              <Card key={key}>
                <Text style={{ color: colors.text, fontSize: 13, lineHeight: 20 }}>{fallback}</Text>
              </Card>
            );
          }
        }
      })}

      {/* Full-Screen Image Zoom Modal */}
      <Modal visible={zoomImage !== null} transparent animationType="fade" onRequestClose={() => setZoomImage(null)}>
        <View style={styles.zoomBackdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close image"
            onPress={() => setZoomImage(null)}
            style={styles.zoomClose}
          >
            <X size={22} color="#FFFFFF" />
          </Pressable>
          {zoomImage ? (
            <View style={{ width: '100%', padding: 16, gap: 12, alignItems: 'center' }}>
              <Image
                source={{ uri: zoomImage.uri }}
                resizeMode="contain"
                style={{ width: '100%', height: '78%' }}
              />
              {zoomImage.caption ? (
                <Text style={{ color: '#FFFFFF', fontSize: 13, textAlign: 'center' }}>
                  {zoomImage.caption}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  imageBase: {
    backgroundColor: '#E2E8F0',
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    padding: 12,
  },
  calloutBox: {
    borderLeftWidth: 4,
    padding: 14,
    gap: 6,
  },
  quoteBox: {
    borderLeftWidth: 4,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  qaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timelineRail: {
    alignItems: 'center',
    width: 14,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 2,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  dateBadge: {
    minWidth: 74,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tableCell: {
    width: 155,
    padding: 10,
    fontSize: 12.5,
    lineHeight: 18,
  },
  zoomBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomClose: {
    position: 'absolute',
    top: 48,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
