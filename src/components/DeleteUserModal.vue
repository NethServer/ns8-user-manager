<script lang="ts" setup>
import type { User } from '@/composables/useUsers'
import type { BaseResponse } from '@/lib/axiosHelpers'
import { NeInlineNotification, NeModal } from '@nethesis/vue-components'
import axios from 'axios'
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  user?: User
}>()

const { t } = useI18n()

const emit = defineEmits(['delete', 'cancel'])

const loading = ref(false)
const error = ref<Error>()
const userToDelete = ref<User>()

function handleClose() {
  if (!loading.value) {
    emit('cancel')
  }
}

watch(
  () => props.user,
  (user) => {
    if (user != undefined) {
      userToDelete.value = user
    }
  }
)

function deleteUser() {
  loading.value = true
  error.value = undefined
  axios
    .post<BaseResponse>('/api/remove-user', {
      user: userToDelete.value!.user
    })
    .then((response) => {
      // A user that no longer exists is already deleted
      if (response.data.status == 'success' || response.data.message == 'user_not_found') {
        emit('delete')
      } else {
        error.value = new Error('errors.unable_to_perform_action')
      }
    })
    .catch((reason: Error) => {
      error.value = reason
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<template>
  <NeModal
    :primary-label="t('user_manager.user_delete')"
    :title="t('user_manager.user_delete_modal_title')"
    :visible="user != undefined"
    kind="warning"
    primary-button-kind="danger"
    :primary-button-loading="loading"
    :primary-button-disabled="loading"
    :close-aria-label="t('close')"
    @primary-click="deleteUser"
    @close="handleClose"
  >
    <div class="space-y-4">
      <NeInlineNotification
        v-if="error"
        :description="t(error.message)"
        :title="t('errors.generic')"
        kind="error"
      />
      <p>
        {{ t('user_manager.user_delete_modal_description', { name: userToDelete!.user }) }}
      </p>
    </div>
  </NeModal>
</template>
