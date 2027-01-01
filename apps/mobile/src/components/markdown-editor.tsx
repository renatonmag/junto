import {
  BoldIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  type LucideIcon,
  StrikethroughIcon,
} from 'lucide-react-native'
import { useRef, useState } from 'react'
import { View } from 'react-native'
import {
  EnrichedMarkdownTextInput,
  type EnrichedMarkdownTextInputInstance,
  type StyleState,
} from 'react-native-enriched-markdown'
import { withUniwind } from 'uniwind'

import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { colors } from '@/constants/theme'
import { toLinkUrl } from '@/lib/post-markdown'
import { cn } from '@/lib/utils'

const NativeEditor = withUniwind(EnrichedMarkdownTextInput)

// Only the formatting of the web app's editor, which shows any other as plain text.
// The menu's own link form would skip the check of the address
const FORMAT_MENU = { underline: { enabled: false }, spoiler: { enabled: false }, link: { enabled: false } }
const SHORTCUTS = { unorderedList: true, orderedList: true }
const MARKDOWN_STYLE = {
  strong: { color: colors.foreground },
  em: { color: colors.foreground },
  link: { color: colors.foreground, underline: true },
}

type Props = {
  label: string
  placeholder: string
  // Read once, when the editor is created
  defaultValue: string
  onChangeMarkdown: (markdown: string) => void
  editable: boolean
}

/** A text field with formatting that reads and writes Markdown, like MarkdownEditor in the web app. */
export function MarkdownEditor({ label, placeholder, defaultValue, onChangeMarkdown, editable }: Props) {
  const editor = useRef<EnrichedMarkdownTextInputInstance>(null)
  const [active, setActive] = useState<StyleState>()
  const [hasSelection, setHasSelection] = useState(false)
  // The address being written, or undefined while the form is closed
  const [linkUrl, setLinkUrl] = useState<string>()
  const [linkInvalid, setLinkInvalid] = useState(false)

  function run(command: (editor: EnrichedMarkdownTextInputInstance) => void) {
    if (!editor.current) return
    // The title may have the focus
    editor.current.focus()
    command(editor.current)
  }

  function toggleLinkForm() {
    setLinkUrl(linkUrl === undefined ? active?.link.destination ?? '' : undefined)
    setLinkInvalid(false)
  }

  function applyLink() {
    const url = toLinkUrl(linkUrl ?? '')
    if (url === null) {
      setLinkInvalid(true)
      return
    }
    // Without any text to link, the address is the text
    if (hasSelection || active?.link.isActive) run(editor => editor.setLink(url))
    else run(editor => editor.insertLink(url, url))
    setLinkUrl(undefined)
  }

  function removeLink() {
    run(editor => editor.removeLink())
    setLinkUrl(undefined)
  }

  return (
    <View className="flex-1">
      <View role="toolbar" aria-label="Formatting" className="flex-row justify-center gap-1 border-b border-input pb-1">
        <FormatButton label="Bold" icon={BoldIcon} active={active?.bold.isActive} disabled={!editable} onPress={() => run(editor => editor.toggleBold())} />
        <FormatButton label="Italic" icon={ItalicIcon} active={active?.italic.isActive} disabled={!editable} onPress={() => run(editor => editor.toggleItalic())} />
        <FormatButton label="Strikethrough" icon={StrikethroughIcon} active={active?.strikethrough.isActive} disabled={!editable} onPress={() => run(editor => editor.toggleStrikethrough())} />
        <FormatButton label="Bulleted list" icon={ListIcon} active={active?.unorderedList.isActive} disabled={!editable} onPress={() => run(editor => editor.toggleUnorderedList())} />
        <FormatButton label="Numbered list" icon={ListOrderedIcon} active={active?.orderedList.isActive} disabled={!editable} onPress={() => run(editor => editor.toggleOrderedList())} />
        <FormatButton label="Link" icon={LinkIcon} active={active?.link.isActive || linkUrl !== undefined} disabled={!editable} onPress={toggleLinkForm} />
      </View>
      {linkUrl !== undefined && (
        <View className="gap-1 border-b border-input py-2">
          <View className="flex-row gap-2">
            <Input
              autoFocus
              value={linkUrl}
              onChangeText={(url) => {
                setLinkUrl(url)
                setLinkInvalid(false)
              }}
              onSubmitEditing={applyLink}
              submitBehavior="submit"
              autoCapitalize="none"
              autoCorrect={false}
              inputMode="url"
              accessibilityLabel="Link address"
              placeholder="https://example.com"
              className={cn('h-11 w-auto flex-1', linkInvalid && 'border-destructive dark:border-destructive')}
            />
            <Button className="h-11" onPress={applyLink}>
              <Text>Apply</Text>
            </Button>
            {active?.link.isActive && (
              <Button variant="outline" className="h-11" onPress={removeLink}>
                <Text>Remove</Text>
              </Button>
            )}
          </View>
          {linkInvalid && <Text accessibilityLiveRegion="polite" className="text-sm text-destructive">Enter a valid address.</Text>}
        </View>
      )}
      <NativeEditor
        ref={editor}
        defaultValue={defaultValue}
        onChangeMarkdown={onChangeMarkdown}
        onChangeState={setActive}
        onChangeSelection={({ start, end }) => setHasSelection(start !== end)}
        editable={editable}
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        cursorColor={colors.foreground}
        markdownStyle={MARKDOWN_STYLE}
        markdownShortcuts={SHORTCUTS}
        formatMenuConfig={FORMAT_MENU}
        linkRegex={null}
        className="flex-1 pt-3 font-sans text-base text-foreground"
      />
    </View>
  )
}

type FormatButtonProps = { label: string, icon: LucideIcon, active?: boolean, disabled: boolean, onPress: () => void }

function FormatButton({ label, icon, active = false, disabled, onPress }: FormatButtonProps) {
  return (
    <Button
      size="icon"
      variant="ghost"
      className={cn('size-11', active && 'bg-foreground/10')}
      aria-label={label}
      accessibilityState={{ selected: active, disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      <Icon as={icon} className="size-4" />
    </Button>
  )
}
