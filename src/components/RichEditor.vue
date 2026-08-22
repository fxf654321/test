<!--
  富文本编辑器组件。
  在 Quill 外层提供统一的 v-model、工具栏、只读状态和内容同步行为。
  组件只返回 HTML 字符串；内容过滤与服务端安全校验仍需由后端完成。
-->
<template>
  <div class="rich-editor">
    <div class="editor-toolbar-extra">
      <el-button size="small" type="primary" @click="convertUrlsToImages">
        🔄 将文本URL转为图片
      </el-button>
    </div>
    <QuillEditor
        ref="quillRef"
        v-model:content="content"
        contentType="html"
        :options="editorOptions"
        @update:content="handleUpdate"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { uploadDetailImage } from '@/api/upload'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const quillRef = ref(null)
const content = ref(props.modelValue)

watch(() => props.modelValue, (val) => {
  if (val !== content.value) content.value = val
})

const handleUpdate = (val) => {
  emit('update:modelValue', val)
}

// 自定义图片上传（保持原有功能）
const imageHandler = async () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    try {
      const url = await uploadDetailImage(file)
      const quill = quillRef.value.getQuill()
      const range = quill.getSelection(true)
      if (range) {
        quill.insertEmbed(range.index, 'image', url)
      }
    } catch (err) {
      ElMessage.error('图片上传失败')
    }
  }
  input.click()
}

// 将编辑器中的纯文本图片URL转换为img标签
const convertUrlsToImages = () => {
  const quill = quillRef.value.getQuill()
  if (!quill) return

  const delta = quill.getContents()
  let changed = false
  const newOps = []

  for (const op of delta.ops) {
    if (op.insert && typeof op.insert === 'string') {
      let text = op.insert
      // 匹配图片URL的正则
      const urlRegex = /(https?:\/\/[^\s]+\.(jpg|jpeg|png|gif|webp|bmp))/gi
      let lastIndex = 0
      let match
      while ((match = urlRegex.exec(text)) !== null) {
        const url = match[0]
        const start = match.index
        const end = start + url.length
        // 前面的普通文本
        if (start > lastIndex) {
          newOps.push({ insert: text.slice(lastIndex, start) })
        }
        // 插入图片
        newOps.push({ insert: { image: url } })
        lastIndex = end
        changed = true
      }
      // 剩余文本
      if (lastIndex < text.length) {
        newOps.push({ insert: text.slice(lastIndex) })
      } else if (!changed) {
        // 如果没有匹配到任何图片URL，保留原操作
        newOps.push(op)
      }
    } else {
      newOps.push(op)
    }
  }

  if (changed) {
    quill.setContents({ ops: newOps })
    ElMessage.success('已将URL转换为图片')
  } else {
    ElMessage.info('未找到可转换的图片URL')
  }
}

const editorOptions = {
  theme: 'snow',
  placeholder: '请输入产品详细介绍...',
  modules: {
    toolbar: {
      container: [
        ['bold', 'italic', 'underline', 'strike'],
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ align: [] }],
        ['link', 'image'],
        ['clean']
      ],
      handlers: {
        image: imageHandler
      }
    }
  }
}
</script>

<style scoped>
.rich-editor {
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}
.editor-toolbar-extra {
  margin-bottom: 8px;
  text-align: right;
}
:deep(.ql-editor) {
  min-height: 250px;
}
</style>
