<script setup lang="ts">
import { TriangleAlertIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import {
  DEFAULT_POD_TITLE,
  hasMarkdownContent,
  isCustomPodTitle,
  isValidMaxParticipants,
  MAX_MAX_PARTICIPANTS,
  MIN_MAX_PARTICIPANTS,
  RECOMMENDED_MAX_PARTICIPANTS
} from '~~/convex/podRules'

// The form of a draft or an active pod. `submit` is only emitted when everything is filled in
defineProps<{ podId: string, submitting: boolean }>()
const emit = defineEmits<{ submit: [] }>()

const form = defineModel<{ title: string, image: string | null, description: string, joinMessage: string, tags: string[], maxParticipants: number }>({ required: true })

const imageUploading = ref(false)

const titleInput = useTemplateRef('titleInput')
const titleMissing = ref(false)
watch(() => form.value.title, () => { titleMissing.value = false })

const descriptionEditor = useTemplateRef('descriptionEditor')
const descriptionMissing = ref(false)
watch(() => form.value.description, () => { descriptionMissing.value = false })

const tagsInput = useTemplateRef('tagsInput')
const tagsMissing = ref(false)
watch(() => form.value.tags, () => { tagsMissing.value = false })

// What is in the input. Only valid numbers go into the form, so a half-typed one never blocks saving the rest
const maxParticipants = ref<string | number>(form.value.maxParticipants)
const maxParticipantsValid = computed(() => isValidMaxParticipants(Number(maxParticipants.value)))
const maxParticipantsInput = useTemplateRef('maxParticipantsInput')
const maxParticipantsInvalid = ref(false)

// Going above the recommended size has to be confirmed once. A pod that is already above it was
const largePodConfirmed = ref(form.value.maxParticipants > RECOMMENDED_MAX_PARTICIPANTS)
const largePodWarning = ref(false)

watch(maxParticipants, async (value) => {
  maxParticipantsInvalid.value = false
  if (!largePodConfirmed.value && Number(value) > RECOMMENDED_MAX_PARTICIPANTS) {
    largePodWarning.value = true
    // The input ignores a second change in the same tick
    await nextTick()
    maxParticipants.value = RECOMMENDED_MAX_PARTICIPANTS
    return
  }
  if (Number(value) !== RECOMMENDED_MAX_PARTICIPANTS) largePodWarning.value = false
  if (maxParticipantsValid.value) form.value.maxParticipants = Number(value)
}, { flush: 'post' })

function confirmLargePod() {
  largePodConfirmed.value = true
  largePodWarning.value = false
  // The button that had the focus is gone
  maxParticipantsInput.value?.$el.focus()
}

// Typing then replaces the default title
function selectDefaultTitle() {
  if (!isCustomPodTitle(form.value.title)) titleInput.value?.select()
}

function submit() {
  titleMissing.value = !isCustomPodTitle(form.value.title)
  descriptionMissing.value = !hasMarkdownContent(form.value.description)
  tagsMissing.value = !form.value.tags.length
  maxParticipantsInvalid.value = !maxParticipantsValid.value
  if (titleMissing.value) return titleInput.value?.focus()
  if (descriptionMissing.value) return descriptionEditor.value?.focus()
  if (tagsMissing.value) return tagsInput.value?.focus()
  if (maxParticipantsInvalid.value) return maxParticipantsInput.value?.$el.focus()

  emit('submit')
}
</script>

<template>
  <!-- The same columns as on the pod's page, so the image is as big as in its card. On smaller screens it goes above, as there -->
  <!-- The title has its own row, so the image starts level with the description editor -->
  <!-- inert: a change made while submitting could no longer be saved -->
  <div :inert="submitting" class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19.5rem]">
    <PodImageUpload v-model="form.image" v-model:uploading="imageUploading" :pod-id="podId" class="min-w-0 lg:col-start-2 lg:row-start-2" />
    <Field class="min-w-0" :data-invalid="titleMissing">
      <!-- The input is as wide as the title, so the asterisk stays next to it. The label makes the rest of the line clickable -->
      <label class="flex cursor-text items-start gap-1.5">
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
          class="field-sizing-content max-w-full min-w-0 bg-transparent font-heading text-4xl font-semibold text-foreground outline-none placeholder:text-muted-foreground"
          @focus="selectDefaultTitle"
        >
        <RequiredMark class="font-heading text-2xl" />
      </label>
      <FieldError v-if="titleMissing" id="title-error">
        Give your pod a name.
      </FieldError>
    </Field>
    <FieldGroup class="min-w-0 lg:col-start-1">
      <Field>
        <MarkdownEditor ref="descriptionEditor" v-model="form.description" label="Description" placeholder="Write your description here" required :pod-id="podId" />
        <FieldError v-if="descriptionMissing">
          Give your pod a description.
        </FieldError>
      </Field>
      <PodJoinMessageField v-model="form.joinMessage" />
      <PodTagsInput ref="tagsInput" v-model="form.tags" :missing="tagsMissing" />
      <Field :data-invalid="maxParticipantsInvalid">
        <FieldLabel for="max-participants" class="gap-1">
          Maximum participants
          <RequiredMark />
        </FieldLabel>
        <div class="flex items-center gap-2">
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
            :aria-describedby="maxParticipantsInvalid ? 'max-participants-error' : largePodWarning ? 'max-participants-warning' : undefined"
            class="max-w-24"
            @change="maxParticipantsInvalid = !maxParticipantsValid"
          />
          <Button v-if="largePodWarning" type="button" variant="outline" @click="confirmLargePod">
            I'm sure
          </Button>
        </div>
        <FieldDescription v-if="largePodWarning" id="max-participants-warning" role="alert" class="flex items-start gap-2">
          <TriangleAlertIcon aria-hidden="true" class="mt-0.5 size-4 shrink-0" />
          We recommend groups of at most five people. You can change this later.
        </FieldDescription>
        <FieldError v-if="maxParticipantsInvalid" id="max-participants-error">
          Enter a whole number from {{ MIN_MAX_PARTICIPANTS }} to {{ MAX_MAX_PARTICIPANTS }}.
        </FieldError>
      </Field>
      <slot name="alert" />
      <div class="flex items-center justify-end gap-4">
        <p role="status" class="text-sm text-muted-foreground">
          <slot name="status" />
        </p>
        <Button type="button" :disabled="imageUploading" @click="submit">
          <Spinner v-if="submitting" />
          Submit
        </Button>
      </div>
    </FieldGroup>
  </div>
</template>
