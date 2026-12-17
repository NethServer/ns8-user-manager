<script lang="ts" setup>
import type { Group } from '@/composables/useGroups'
import type { BaseResponse } from '@/lib/axiosHelpers'
import { NeInlineNotification, NeModal } from '@nethesis/vue-components'
import axios from 'axios'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  group?: Group
}>()

const emit = defineEmits(['delete', 'cancel'])

const loading = ref(false)
const error = ref<Error>()

function handleClose() {
  if (!loading.value) {
    emit('cancel')
  }
}

function deleteGroup() {
  loading.value = true
  error.value = undefined
  axios
    .post<BaseResponse>('/api/remove-group', {
      group: props.group!.group
    })
    .then((response) => {
      // A group that no longer exists is already deleted
      if (response.data.status == 'success' || response.data.message == 'group_not_found') {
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
    :primary-label="t('user_manager.group_delete')"
    :title="t('user_manager.group_delete_modal_title')"
    :visible="group != undefined"
    kind="warning"
    primary-button-kind="danger"
    :primary-button-loading="loading"
    :primary-button-disabled="loading"
    :close-aria-label="t('close')"
    @primary-click="deleteGroup"
    @close="handleClose"
  >
    <div class="space-y-4">
      <NeInlineNotification
        v-if="error"
        kind="error"
        :title="t('errors.generic')"
        :description="t(error.message)"
      />
      <p>
        {{ t('user_manager.group_delete_modal_description', { name: group?.group }) }}
      </p>
    </div>
  </NeModal>
</template>
