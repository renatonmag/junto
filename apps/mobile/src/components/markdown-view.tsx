import { EnrichedMarkdownText, type MarkdownStyle } from 'react-native-enriched-markdown'

import { colors } from '@/constants/theme'
import { openLink } from '@/lib/open-link'

const TEXT = { fontFamily: 'BricolageGrotesque_400Regular', fontSize: 16, lineHeight: 24, color: colors.foreground }

const HEADING = { ...TEXT, fontFamily: 'BricolageGrotesque_600SemiBold', fontWeight: 'normal', fontSize: 18, marginTop: 0, marginBottom: 8 }

const MARKDOWN_STYLE: MarkdownStyle = {
  paragraph: { ...TEXT, marginTop: 0, marginBottom: 12 },
  list: { ...TEXT, marginTop: 0, marginBottom: 12, itemSpacing: 4, bulletColor: colors.foreground, markerColor: colors.foreground },
  // The web app's editor can't write headings, so all levels look the same
  h1: HEADING,
  h2: HEADING,
  h3: HEADING,
  h4: HEADING,
  h5: HEADING,
  h6: HEADING,
  // The font has a file for each weight, so nothing has to be made bolder
  strong: { fontFamily: 'BricolageGrotesque_700Bold', fontWeight: 'normal', color: colors.foreground },
  em: { color: colors.foreground },
  strikethrough: { color: colors.foreground },
  link: { color: colors.foreground, underline: true },
  image: { borderRadius: 8, marginTop: 0, marginBottom: 12 },
}

/** Shows Markdown the way MarkdownEditor writes it, like MarkdownView in the web app. */
export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <EnrichedMarkdownText
      // The web app's editor saves blank lines as <br />
      markdown={markdown.replace(/^<br \/>$/gm, '')}
      markdownStyle={MARKDOWN_STYLE}
      selectable
      onLinkPress={({ url }) => openLink(url)}
    />
  )
}
