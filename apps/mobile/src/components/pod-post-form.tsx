import { hasMarkdownContent, MAX_POST_TITLE_LENGTH } from '@junto/web/convex/podRules'
import { ActivityIndicator, KeyboardAvoidingView, TextInput, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { FormAlert } from '@/components/form-alert'
import { MarkdownEditor } from '@/components/markdown-editor'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

type Props = {
  podTitle: string
  title: string
  onChangeTitle: (title: string) => void
  // Markdown
  text: string
  onChangeText: (text: string) => void
  pending: boolean
  message?: string
  onSubmit: () => void
  onCancel: () => void
}

/** The content of a modal to write a post. */
export function PodPostForm({ podTitle, title, onChangeTitle, text, onChangeText, pending, message, onSubmit, onCancel }: Props) {
  const complete = title.trim() !== '' && hasMarkdownContent(text)

  return (
    // A modal is a window of its own, so it doesn't get the app's safe area
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-background">
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          <View className="flex-row items-center justify-between border-b border-border px-2 py-2">
            <Button variant="ghost" className="h-11" disabled={pending} onPress={onCancel}>
              <Text>Cancel</Text>
            </Button>
            <Button className="mr-2" aria-busy={pending} disabled={!complete || pending} onPress={onSubmit}>
              {pending && <ActivityIndicator size="small" colorClassName="accent-primary-foreground" />}
              <Text>Post</Text>
            </Button>
          </View>
          <View className="flex-1 gap-3 p-4">
            <Text variant="muted" numberOfLines={1}>
              Posting in <Text className="text-sm font-semibold">{podTitle}</Text>
            </Text>
            {message !== undefined && <FormAlert message={message} />}
            <TextInput
              autoFocus
              value={title}
              onChangeText={onChangeTitle}
              editable={!pending}
              maxLength={MAX_POST_TITLE_LENGTH}
              accessibilityLabel="Post title"
              placeholder="Title"
              placeholderTextColorClassName="accent-muted-foreground"
              className="p-0 text-2xl font-semibold text-foreground"
            />
            <MarkdownEditor
              label="Post text"
              placeholder="Write something..."
              defaultValue={text}
              onChangeMarkdown={onChangeText}
              editable={!pending}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
