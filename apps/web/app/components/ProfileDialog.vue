<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import { api } from '#convex/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { INVALID_HANDLE_MESSAGE, profileSchema } from '@/lib/profile-schema'
import { isValidHandle, normalizeHandle } from '~~/convex/profileRules'

// `profile` is only the starting point: later updates don't replace what is being typed
const props = defineProps<{
  profile: { firstName: string, lastName: string, handle: string, confirmed: boolean }
}>()
const emit = defineEmits<{ close: [] }>()

// A new user has to confirm, so there is no way to close the dialog. Doesn't
// change while saving, which would flash the other texts
const isNew = !props.profile.confirmed

const { user, fetchSession } = useUserSession()
const { track } = useAnalytics()
const { form, errors, validate } = useZodForm(profileSchema, {
  firstName: props.profile.firstName,
  lastName: props.profile.lastName,
  handle: props.profile.handle
})
const { mutate: saveProfile, error: saveError } = useConvexMutation(api.profiles.saveMyProfile)
const saving = ref(false)

const uploadFile = useFileUpload()
const { mutate: saveImage } = useConvexMutation(api.profiles.saveMyImage)
// What to save as the picture: a new one, null to remove it, or undefined to keep it
const newImage = ref<Blob | null>()
const imageError = ref(false)

/** Saves the picture if it changed. Returns whether it worked. */
async function submitImage() {
  imageError.value = false
  if (newImage.value === undefined) return true
  try {
    const saved = await saveImage({ storageId: newImage.value && await uploadFile(newImage.value) })
    // Saving again, after an error in the other details, shouldn't upload it twice
    if (saved) newImage.value = undefined
    imageError.value = !saved
  } catch {
    imageError.value = true
  }
  return !imageError.value
}

const handle = computed(() => normalizeHandle(form.value.handle))
const checkedHandle = refDebounced(handle, 300)
const { data: available } = useConvexQuery(
  api.profiles.isHandleAvailable,
  () => isValidHandle(checkedHandle.value) ? { handle: checkedHandle.value } : 'skip',
  { auth: 'required' }
)

const handleStatus = computed(() => {
  if (!isValidHandle(handle.value)) return 'invalid'
  if (handle.value !== checkedHandle.value || available.value === undefined) return 'checking'
  return available.value ? 'available' : 'taken'
})
const handleError = computed(() => {
  if (handleStatus.value === 'invalid') return INVALID_HANDLE_MESSAGE
  if (handleStatus.value === 'taken') return `@${handle.value} is already taken.`
  return undefined
})

const handleId = useId()

async function submit() {
  const values = validate()
  // While still checking, the mutation has the final say
  if (!values || handleError.value || saving.value) return
  saving.value = true
  try {
    // First, because the dialog of a new user closes once their details are saved
    if (!await submitImage()) return
    try {
      await saveProfile(values)
      if (isNew) track('signup_completed')
    } finally {
      // The session has the name and picture that the rest of the app shows
      await fetchSession({ force: true }).catch(() => {})
    }
    emit('close')
  } catch {
    // `saveError` is set
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Dialog :open="true" @update:open="isNew || saving || emit('close')">
    <DialogContent :show-close-button="!isNew">
      <DialogHeader>
        <DialogTitle>{{ isNew ? 'Confirm your details' : 'Edit profile' }}</DialogTitle>
        <DialogDescription>
          {{ isNew ? 'Check that everything is right, and change what you want. We picked an @ for you.' : 'Your picture, your name and your @ on Junto.' }}
        </DialogDescription>
      </DialogHeader>
      <form novalidate @submit.prevent="submit">
        <FieldGroup>
          <FormAlert
            v-if="saveError"
            type="error"
            :message="isConvexError(saveError, 'HANDLE_TAKEN') ? 'Someone just took this @. Please choose another one.' : 'Could not save your details. Please try again.'"
          />
          <FormAlert v-if="imageError" type="error" message="Could not save your picture. Please try again." />
          <ProfileImageField v-model="newImage" :name="`${form.firstName} ${form.lastName}`" :current-image="user?.image" :disabled="saving" />
          <FormField v-model="form.firstName" label="Name" name="firstName" type="text" autocomplete="given-name" :error="errors.firstName" />
          <FormField v-model="form.lastName" label="Surname" name="lastName" type="text" autocomplete="family-name" :error="errors.lastName" />
          <Field :data-invalid="!!handleError">
            <FieldLabel :for="handleId">
              Your @
            </FieldLabel>
            <div class="relative">
              <span class="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground" aria-hidden="true">@</span>
              <Input
                :id="handleId"
                v-model="form.handle"
                name="handle"
                type="text"
                class="pl-7"
                autocomplete="off"
                autocapitalize="none"
                spellcheck="false"
                :aria-invalid="!!handleError"
                :aria-describedby="`${handleId}-status`"
              />
            </div>
            <div :id="`${handleId}-status`" aria-live="polite">
              <FieldError v-if="handleError">
                {{ handleError }}
              </FieldError>
              <FieldDescription v-else>
                {{ handleStatus === 'checking' ? 'Checking…' : `@${handle} is available.` }}
              </FieldDescription>
            </div>
          </Field>
          <DialogFooter>
            <Button type="submit" :disabled="saving || !!handleError">
              <Spinner v-if="saving" />
              {{ isNew ? 'Confirm' : 'Save' }}
            </Button>
          </DialogFooter>
        </FieldGroup>
      </form>
    </DialogContent>
  </Dialog>
</template>
