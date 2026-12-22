<script lang="ts" setup>
import SideDrawer from '@/components/SideDrawer.vue'
import { useUsers } from '@/composables/useUsers'
import type { ErrorResponse } from '@/lib/axiosHelpers'
import { MessageBag } from '@/lib/validation'
import {
  focusElement,
  NeButton,
  NeCombobox,
  NeInlineNotification,
  NeSkeleton,
  NeTextInput,
  type NeComboboxOption
} from '@nethesis/vue-components'
import axios from 'axios'
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { comboboxChoices: userComboboxChoices, loading: userLoading } = useUsers()

const { t } = useI18n()

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits(['success', 'cancel'])

const name = ref('')
const description = ref('')
const users = ref<Array<NeComboboxOption>>([])
const nameRef = ref<InstanceType<typeof NeTextInput>>()

const validationErrors = ref(new MessageBag())
const loading = ref(false)
const error = ref<Error>()

watch(
  () => props.show,
  (show) => {
    if (show) {
      name.value = ''
      description.value = ''
      users.value = []
      validationErrors.value.clear()
      error.value = undefined
    }
  }
)

async function submit() {
  loading.value = true
  error.value = undefined
  validationErrors.value.clear()
  try {
    const response = await axios.post<ErrorResponse>('/api/add-group', {
      group: name.value,
      description: description.value,
      users: users.value.map((user) => user.id)
    })
    if (response.data.status == 'success') {
      emit('success')
    } else if (response.data.error?.some((item) => item.error == 'group_already_exists')) {
      validationErrors.value.append('group', t('user_manager.group_already_exists'))
      focusElement(nameRef)
    } else {
      error.value = new Error('errors.unable_to_perform_action')
    }
  } catch (reason: unknown) {
    error.value = reason instanceof Error ? reason : new Error('errors.unable_to_perform_action')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <SideDrawer :show="show" :title="t('user_manager.add_group')" @cancel="$emit('cancel')">
    <template #default>
      <form id="create-group" class="space-y-4" @submit.prevent="submit">
        <NeInlineNotification
          v-if="error"
          :description="t(error.message)"
          :title="t('user_manager.cannot_create_group')"
          kind="error"
        />
        <NeTextInput
          ref="nameRef"
          v-model="name"
          :disabled="loading"
          :invalid-message="validationErrors.getFirstMessage('group')"
          :label="t('user_manager.group_name')"
          required
        />
        <NeTextInput
          v-model="description"
          :disabled="loading"
          :label="t('user_manager.group_description')"
          required
        />
        <NeSkeleton v-if="userLoading" :lines="2" />
        <NeCombobox
          v-else
          v-model="users"
          :disabled="loading"
          :label="t('user_manager.users')"
          :options="userComboboxChoices"
          :placeholder="t('user_manager.choose_users')"
          multiple
          name="users"
          :no-results-label="t('ne_combobox.no_results')"
          :limited-options-label="t('ne_combobox.limited_options_label')"
          :no-options-label="t('ne_combobox.no_options_label')"
          :selected-label="t('ne_combobox.selected')"
          :user-input-label="t('ne_combobox.user_input_label')"
          :optional-label="t('optional')"
        />
      </form>
    </template>
    <template #footer>
      <div class="flex flex-col justify-end gap-4 sm:flex-row">
        <NeButton :disabled="loading" kind="tertiary" @click="$emit('cancel')">
          {{ t('user_manager.cancel') }}
        </NeButton>
        <NeButton
          :disabled="loading"
          :loading="loading"
          form="create-group"
          kind="primary"
          type="submit"
        >
          {{ t('user_manager.add_group') }}
        </NeButton>
      </div>
    </template>
  </SideDrawer>
</template>
