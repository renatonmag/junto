<script setup lang="ts">
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import {
  DEFAULT_POD_TITLE,
  hasMarkdownContent,
  isCustomPodTitle,
  isValidMaxParticipants,
  MAX_MAX_PARTICIPANTS,
  MIN_MAX_PARTICIPANTS
} from '~~/convex/podRules'

// `draft` is only the starting point: later updates of it are this form's own saves
const props = defineProps<{
  podId: string
  draft: { title: string, image: string | null, description: string, maxParticipants: number }
}>()

const router = useRouter()
const form = ref({ ...props.draft })
const { mutate: updateDraft } = useConvexMutation(api.pods.updateDraft)
const { status, error, flush } = useAutosave(form, draft => updateDraft({ podId: props.podId, ...draft }))

const saveError = computed(() => isConvexError(error.value, 'TOO_LONG')
  ? 'This draft is too long to save. Shorten the description.'
  : 'Could not save this draft.')

const imageUploading = ref(false)

const titleInput = useTemplateRef('titleInput')
const titleMissing = ref(false)
watch(() => form.value.title, () => { titleMissing.value = false })

const descriptionEditor = useTemplateRef('descriptionEditor')
const descriptionMissing = ref(false)
watch(() => form.value.description, () => { descriptionMissing.value = false })

// What is in the input. Only valid numbers go into the form, so a half-typed one never blocks saving the rest
const maxParticipants = ref<string | number>(props.draft.maxParticipants)
const maxParticipantsValid = computed(() => isValidMaxParticipants(Number(maxParticipants.value)))
const maxParticipantsInput = useTemplateRef('maxParticipantsInput')
const maxParticipantsInvalid = ref(false)
watch(maxParticipants, (value) => {
  maxParticipantsInvalid.value = false
  if (maxParticipantsValid.value) form.value.maxParticipants = Number(value)
})

// Typing then replaces the default title
function selectDefaultTitle() {
  if (!isCustomPodTitle(form.value.title)) titleInput.value?.select()
}

const { mutate: submitDraft, error: submitError } = useConvexMutation(api.pods.submitDraft)
const submitting = ref(false)

async function submit() {
  titleMissing.value = !isCustomPodTitle(form.value.title)
  descriptionMissing.value = !hasMarkdownContent(form.value.description)
  maxParticipantsInvalid.value = !maxParticipantsValid.value
  if (titleMissing.value) return titleInput.value?.focus()
  if (descriptionMissing.value) return descriptionEditor.value?.focus()
  if (maxParticipantsInvalid.value) return maxParticipantsInput.value?.$el.focus()

  submitting.value = true
  try {
    await flush()
    // The alert for a failed save is already showing
    if (status.value !== 'saved') return
    await submitDraft({ podId: props.podId })
    await router.push('/pods/mine')
  } catch {
    // `submitError` is set
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <!-- inert: a change made while submitting could no longer be saved -->
  <FieldGroup :inert="submitting">
    <PodImageUpload v-model="form.image" v-model:uploading="imageUploading" :pod-id="podId" />
    <Field :data-invalid="titleMissing">
      <input
        ref="titleInput"
        v-model="form.title"
        name="title"
        maxlength="100"
        autocomplete="off"
        required
        aria-label="Pod title"
        :placeholder="DEFAULT_POD_TITLE"
        :aria-invalid="titleMissing"
        :aria-describedby="titleMissing ? 'title-error' : undefined"
        class="w-full bg-transparent font-heading text-4xl font-semibold text-foreground outline-none placeholder:text-muted-foreground"
        @focus="selectDefaultTitle"
      >
      <FieldError v-if="titleMissing" id="title-error">
        Give your pod a name.
      </FieldError>
    </Field>
    <Field>
      <MarkdownEditor ref="descriptionEditor" v-model="form.description" label="Description" placeholder="Write your description here" :pod-id="podId" />
      <FieldError v-if="descriptionMissing">
        Give your pod a description.
      </FieldError>
    </Field>
    <Field :data-invalid="maxParticipantsInvalid">
      <FieldLabel for="max-participants">
        Maximum participants
      </FieldLabel>
      <Input
        id="max-participants"
        ref="maxParticipantsInput"
        v-model="maxParticipants"
        type="number"
        inputmode="numeric"
        :min="MIN_MAX_PARTICIPANTS"
        :max="MAX_MAX_PARTICIPANTS"
        required
        :aria-invalid="maxParticipantsInvalid"
        :aria-describedby="maxParticipantsInvalid ? 'max-participants-error' : undefined"
        class="max-w-24"
        @change="maxParticipantsInvalid = !maxParticipantsValid"
      />
      <FieldError v-if="maxParticipantsInvalid" id="max-participants-error">
        Enter a whole number from {{ MIN_MAX_PARTICIPANTS }} to {{ MAX_MAX_PARTICIPANTS }}.
      </FieldError>
    </Field>
    <div v-if="status === 'error'" class="flex items-center gap-2">
      <FormAlert type="error" :message="saveError" />
      <Button type="button" variant="outline" @click="flush">
        Try again
      </Button>
    </div>
    <FormAlert v-else-if="submitError" type="error" message="Could not submit this pod. Please try again." />
    <div class="flex items-center justify-end gap-4">
      <p role="status" class="text-sm text-muted-foreground">
        {{ { saved: 'Draft saved', saving: 'Saving…', error: 'Not saved' }[status] }}
      </p>
      <Button type="button" :disabled="imageUploading" @click="submit">
        <Spinner v-if="submitting" />
        Submit
      </Button>
    </div>
  </FieldGroup>
</template>
