<!--
  产品新增与编辑表单。
  统一管理基本信息、分类、主图、详情图、标签、文件资源和规格参数。
  打开时根据 mode 初始化数据；提交前把数组和规格转换为后端需要的字符串或 JSON。
  上传过程会及时更新本地表单，但最终产品数据只有点击保存后才提交。
-->
<template>
  <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑产品' : '新增产品'"
      width="70%"
      @close="handleClose"
      destroy-on-close
      class="product-dialog"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
  >
    <div class="dialog-content">
      <el-form
          ref="formRef"
          :model="localFormData"
          :rules="formRules"
          label-width="110px"
          label-position="right"
      >
        <!-- ====== 基本信息 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <InfoFilled/>
            </el-icon>
            <span>基本信息</span>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12" :md="12">
              <el-form-item label="产品名称" prop="name">
                <el-input v-model="localFormData.name" placeholder="请输入产品名称"/>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :md="12">
              <el-form-item label="选择分类" prop="categoryId">
                <el-tree-select
                    v-model="localFormData.categoryId"
                    :data="categories"
                    :props="{ label: 'name', value: 'id', children: 'children' }"
                    placeholder="请选择分类"
                    clearable
                    filterable
                    check-strictly
                    default-expand-all
                    style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12" :md="12">
              <el-form-item label="产品副标题">
                <el-input v-model="localFormData.subtitle" placeholder="请输入产品副标题"/>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12" :md="12">
              <el-form-item label="排序权重">
                <el-input-number v-model="localFormData.sortOrder" :min="0" :max="9999" style="width: 100%"/>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :xs="12" :sm="12" :md="12">
              <el-form-item label="发布状态">
                <el-switch v-model="localFormData.isPublish" inline-prompt active-text="发布" inactive-text="下架"/>
              </el-form-item>
            </el-col>
            <el-col :xs="12" :sm="12" :md="12">
              <el-form-item label="置顶状态">
                <el-switch v-model="localFormData.isTop" inline-prompt active-text="置顶" inactive-text="普通"/>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="产品摘要" prop="summary">
            <el-input
                v-model="localFormData.summary"
                type="textarea"
                :rows="2"
                placeholder="请输入产品摘要"
                maxlength="1500"
                show-word-limit
            />
          </el-form-item>
        </div>

        <!-- ====== 图片配置 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Picture/>
            </el-icon>
            <span>图片配置</span>
          </div>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="24" :md="24">
              <el-form-item label="产品主图">
                <div class="main-image-upload">
                  <div class="image-upload-actions">
                    <el-upload
                        class="avatar-uploader"
                        :show-file-list="false"
                        accept="image/jpeg,image/png,image/webp"
                        :before-upload="handleBeforeUpload"
                        :http-request="handleMainImageUpload"
                    >
                      <img v-if="localFormData.mainImage" :src="localFormData.mainImage" class="main-image"/>
                      <el-icon v-else class="avatar-uploader-icon">
                        <Plus/>
                      </el-icon>
                    </el-upload>
                    <el-popover
                        v-model:visible="imageUrlPopoverVisible.main"
                        placement="right"
                        :width="360"
                        trigger="click"
                    >
                      <div class="url-image-popover">
                        <el-input
                            v-model="imageUrlInputs.main"
                            placeholder="请输入图片 URL"
                            clearable
                            @keyup.enter="applyImageUrl('main')"
                        />
                        <div class="url-image-popover-actions">
                          <el-button size="small" @click="closeImageUrlPopover('main')">取消</el-button>
                          <el-button size="small" type="primary" @click="applyImageUrl('main')">确认</el-button>
                        </div>
                      </div>
                      <template #reference>
                        <el-button type="primary" plain>URL转图片</el-button>
                      </template>
                    </el-popover>
                  </div>
                  <div class="upload-tip">建议尺寸：400x400px，支持 JPG、PNG、WebP，单张不超过 20MB</div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="详情图片">
            <div class="detail-images-upload">
              <div class="image-upload-actions">
                <el-upload
                    ref="detailImageUploadRef"
                    list-type="picture-card"
                    v-model:file-list="detailImageFileList"
                    :before-upload="handleBeforeUpload"
                    :http-request="handleDetailImageUpload"
                    :on-success="handleDetailImageSuccess"
                    :on-remove="handleDetailImageRemove"
                    multiple
                >
                  <el-icon>
                    <Plus/>
                  </el-icon>
                  <template #file="{ file }">
                    <div class="detail-image-card">
                      <img
                          class="detail-image-card__thumbnail"
                          :src="file.url"
                          :alt="file.name"
                      />
                      <div class="detail-image-card__actions">
                        <el-button
                            class="detail-image-card__action"
                            circle
                            size="small"
                            :disabled="getDetailImageIndex(file) <= 0"
                            title="向左移动"
                            aria-label="向左移动"
                            @click.stop="moveDetailImage(file, -1)"
                        >
                          <el-icon><ArrowLeft/></el-icon>
                        </el-button>
                        <el-button
                            class="detail-image-card__action"
                            circle
                            size="small"
                            :disabled="getDetailImageIndex(file) < 0 || getDetailImageIndex(file) >= detailImageFileList.length - 1"
                            title="向右移动"
                            aria-label="向右移动"
                            @click.stop="moveDetailImage(file, 1)"
                        >
                          <el-icon><ArrowRight/></el-icon>
                        </el-button>
                        <el-button
                            class="detail-image-card__action detail-image-card__delete"
                            circle
                            size="small"
                            title="删除图片"
                            aria-label="删除图片"
                            @click.stop="removeDetailImage(file)"
                        >
                          <el-icon><Delete/></el-icon>
                        </el-button>
                      </div>
                    </div>
                  </template>
                </el-upload>
                <el-popover
                    v-model:visible="imageUrlPopoverVisible.detail"
                    placement="right"
                    :width="360"
                    trigger="click"
                >
                  <div class="url-image-popover">
                    <el-input
                        v-model="imageUrlInputs.detail"
                        placeholder="请输入图片 URL"
                        clearable
                        @keyup.enter="applyImageUrl('detail')"
                    />
                    <div class="url-image-popover-actions">
                      <el-button size="small" @click="closeImageUrlPopover('detail')">取消</el-button>
                      <el-button size="small" type="primary" @click="applyImageUrl('detail')">确认</el-button>
                    </div>
                  </div>
                  <template #reference>
                    <el-button type="primary" plain>URL转图片</el-button>
                  </template>
                </el-popover>
              </div>
              <div class="upload-tip">详情图片用于产品详情页展示，可使用左右箭头调整顺序；建议尺寸：800x800px，支持多张上传，单张不超过 20MB</div>
            </div>
          </el-form-item>
          <el-form-item label="标签图片">
            <div class="detail-images-upload">
              <div class="image-upload-actions">
                <el-upload
                    list-type="picture-card"
                    :file-list="tagsImageFileList"
                    :before-upload="handleBeforeUpload"
                    :http-request="handleTagsImageUpload"
                    :on-remove="handleTagsImageRemove"
                    :limit="1"
                >
                  <el-icon>
                    <Plus/>
                  </el-icon>
                </el-upload>
                <el-popover
                    v-model:visible="imageUrlPopoverVisible.tags"
                    placement="right"
                    :width="360"
                    trigger="click"
                >
                  <div class="url-image-popover">
                    <el-input
                        v-model="imageUrlInputs.tags"
                        placeholder="请输入图片 URL"
                        clearable
                        @keyup.enter="applyImageUrl('tags')"
                    />
                    <div class="url-image-popover-actions">
                      <el-button size="small" @click="closeImageUrlPopover('tags')">取消</el-button>
                      <el-button size="small" type="primary" @click="applyImageUrl('tags')">确认</el-button>
                    </div>
                  </div>
                  <template #reference>
                    <el-button type="primary" plain>URL转图片</el-button>
                  </template>
                </el-popover>
              </div>
              <div class="upload-tip">标签图片用于产品标签展示，支持上传一张图片，大小不超过 20MB</div>
            </div>
          </el-form-item>
        </div>

        <!-- ====== PDF画册 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Document/>
            </el-icon>
            <span>PDF画册</span>
          </div>
          <el-form-item label="PDF画册">
            <div class="file-upload-wrapper">
              <el-upload
                  ref="pdfUploadRef"
                  v-model:file-list="pdfFileList"
                  :before-upload="(file) => handleBeforeFileUpload(file, 'pdf')"
                  :http-request="(options) => handleFileUpload('pdf', options.file)"
                  :on-remove="(file) => handleFileRemove('pdf', file)"
                  multiple
              >
                <el-button type="primary">
                  <el-icon>
                    <Upload/>
                  </el-icon>
                  上传画册文件
                </el-button>
                <template #file="{ file }">
                  <div class="pdf-file-item">
                    <a
                        v-if="file.url"
                        class="pdf-file-link"
                        :href="file.url"
                        :title="file.url"
                        :download="file.name"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                      <el-icon><Document/></el-icon>
                      <span>{{ file.url }}</span>
                    </a>
                    <span v-else class="pdf-file-pending">
                      <el-icon><Document/></el-icon>
                      <span>{{ file.name }}（上传中）</span>
                    </span>
                    <el-button
                        type="danger"
                        text
                        :icon="Delete"
                        aria-label="删除画册文件"
                        @click.stop="removePdfUploadFile(file)"
                    />
                  </div>
                </template>
              </el-upload>
              <div class="upload-tip">支持上传任意格式文件，可上传多个，单个不超过50MB，上传后自动获取下载链接</div>
            </div>
          </el-form-item>
        </div>

        <!-- ====== 工况视频 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <VideoCamera/>
            </el-icon>
            <span>工况视频</span>
          </div>

          <el-form-item label="工况视频">
            <div class="file-upload-wrapper">
              <el-upload
                  ref="videoUploadRef"
                  v-model:file-list="videoFileList"
                  :before-upload="(file) => handleBeforeFileUpload(file, 'video')"
                  :http-request="(options) => handleFileUpload('video', options.file)"
                  :on-remove="(file) => handleFileRemove('video', file)"
                  multiple
              >
                <el-button type="primary">
                  <el-icon>
                    <Upload/>
                  </el-icon>
                  上传视频
                </el-button>
              </el-upload>
              <div class="upload-tip">支持MP4等常见视频格式，可上传多个，上传后自动获取播放链接</div>
            </div>
          </el-form-item>
        </div>

        <!-- ====== 视角资源 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Picture/>
            </el-icon>
            <span>视角资源</span>
          </div>
          <el-form-item label="视角资源">
            <div class="file-upload-wrapper">
              <el-upload
                  ref="perspectiveUploadRef"
                  list-type="picture-card"
                  v-model:file-list="perspectiveFileList"
                  :before-upload="(file) => handleBeforeFileUpload(file, 'perspective')"
                  :http-request="(options) => handleFileUpload('perspective', options.file)"
                  :on-remove="(file) => handleFileRemove('perspective', file)"
                  multiple
              >
                <el-button type="primary">
                  <el-icon>
                    <Upload/>
                  </el-icon>
                  上传视角资源
                </el-button>
              </el-upload>
              <div class="upload-tip">支持图片或视频格式，单个文件不超过 20MB，用于展示不同视角</div>
            </div>
          </el-form-item>
        </div>

        <!-- ====== 内容描述 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <Document/>
            </el-icon>
            <span>内容描述</span>
          </div>
          <el-form-item label="产品描述">
            <el-input
                v-model="localFormData.description"
                type="textarea"
                :rows="4"
                placeholder="请输入产品详细描述"
                maxlength="2000"
                show-word-limit
            />
          </el-form-item>
          <el-form-item label="富文本内容">
            <RichEditor v-model="localFormData.richContent"/>
          </el-form-item>
        </div>

        <!-- ====== 标签与规格 ====== -->
        <div class="form-section">
          <div class="section-title">
            <el-icon>
              <PriceTag/>
            </el-icon>
            <span>标签与规格</span>
          </div>
          <el-form-item label="产品标签">
            <el-select
                v-model="tagList"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请选择或输入标签"
                style="width: 100%"
            >
              <el-option
                  v-for="tag in tagOptions"
                  :key="tag"
                  :label="tag"
                  :value="tag"
              />
            </el-select>
            <div class="upload-tip">支持自定义标签，用于产品筛选和推荐</div>
          </el-form-item>
          <el-form-item label="规格参数">
            <div class="spec-list">
              <div v-for="(spec, index) in specList" :key="index" class="spec-item">
                <div class="spec-item-content">
                  <el-input
                      v-model="spec.key"
                      placeholder="参数名称"
                      size="default"
                      class="spec-key"
                  />
                  <el-input
                      v-model="spec.value"
                      placeholder="参数值"
                      size="default"
                      class="spec-value"
                  />
                  <div class="spec-actions">
                    <el-button
                        type="primary"
                        link
                        title="上移"
                        aria-label="上移规格参数"
                        :disabled="index === 0"
                        @click="moveSpec(index, 'up')"
                    >
                      <el-icon><Top/></el-icon>
                    </el-button>
                    <el-button
                        type="primary"
                        link
                        title="下移"
                        aria-label="下移规格参数"
                        :disabled="index === specList.length - 1"
                        @click="moveSpec(index, 'down')"
                    >
                      <el-icon><Bottom/></el-icon>
                    </el-button>
                    <el-button type="danger" link title="删除" aria-label="删除规格参数" @click="removeSpec(index)">
                      <el-icon><Delete/></el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
              <el-button type="primary" link @click="addSpec" class="add-spec-btn">
                <el-icon>
                  <Plus/>
                </el-icon>
                添加规格参数
              </el-button>
            </div>
          </el-form-item>
        </div>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting" :disabled="loading">
          {{ isEditMode ? '保存修改' : '确认新增' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import {ref, reactive, watch, computed} from 'vue'
import {ElMessage} from 'element-plus'
import {
  Plus,
  Picture,
  Delete,
  Top,
  Bottom,
  Document,
  InfoFilled,
  PriceTag,
  VideoCamera,
  Upload,
  ArrowLeft,
  ArrowRight
} from '@element-plus/icons-vue'
import type {FormInstance, UploadFile, UploadInstance, UploadRawFile} from 'element-plus'
import type {Product} from '@/api/product'
// ===== 统一使用 uploadDetailImage 和 uploadMainImage =====
import {uploadDetailImage, uploadMainImage} from '@/api/upload'
import RichEditor from '@/components/RichEditor.vue'

const props = defineProps<{
  visible: boolean
  mode: 'add' | 'edit'
  initialData?: Product | null
  categories: any[]
  siteId: number
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'submit', data: Product): void
  (e: 'close'): void
}>()

const dialogVisible = ref(false)
const isEditMode = computed(() => props.mode === 'edit')
const submitting = ref(false)
const formRef = ref<FormInstance | null>(null)

const pdfUploadRef = ref<UploadInstance>()
const videoUploadRef = ref<UploadInstance>()
const perspectiveUploadRef = ref<UploadInstance>()
const detailImageUploadRef = ref<UploadInstance>()

const tagOptions = ref(['热销', '新品', '推荐', '促销', '限量', '预定'])
const specList = ref<Array<{ key: string; value: string }>>([])
const detailImageList = ref<string[]>([])
const detailImageFileList = ref<UploadFile[]>([])
const tagsImageFileList = ref<UploadFile[]>([])
const tagList = ref<string[]>([])

type ImageUrlTarget = 'main' | 'detail' | 'tags'

const imageUrlInputs = reactive<Record<ImageUrlTarget, string>>({
  main: '',
  detail: '',
  tags: ''
})
const imageUrlPopoverVisible = reactive<Record<ImageUrlTarget, boolean>>({
  main: false,
  detail: false,
  tags: false
})

const resetImageUrlControls = () => {
  imageUrlInputs.main = ''
  imageUrlInputs.detail = ''
  imageUrlInputs.tags = ''
  imageUrlPopoverVisible.main = false
  imageUrlPopoverVisible.detail = false
  imageUrlPopoverVisible.tags = false
}

// 文件列表
const pdfFileList = ref<UploadFile[]>([])
const videoFileList = ref<UploadFile[]>([])
const perspectiveFileList = ref<UploadFile[]>([])

// URL列表（用于提交）
const pdfUrlList = ref<string[]>([])
const videoUrlList = ref<string[]>([])
const perspectiveUrlList = ref<string[]>([])

const localFormData = reactive<Omit<Product, 'perspectiveUrls'> & { perspectiveUrls?: any }>({
  siteId: props.siteId,
  categoryId: undefined,
  name: '',
  subtitle: '',
  summary: '',
  description: '',
  mainImage: '',
  images: '',
  detailImages: '',
  richContent: '',
  tags: '',
  tagsImage: '',
  pdfUrl: '',
  videoUrls: [],
  perspectiveUrls: [],
  isPublish: true,
  isTop: false,
  sortOrder: 0
})

const formRules = {
  name: [{required: true, message: '请输入产品名称', trigger: 'blur'}],
  categoryId: [{required: true, message: '请选择分类', trigger: 'change'}],
  summary: [{required: true, message: '请输入产品摘要', trigger: 'blur'}]
}

watch(() => props.visible, (val) => {
  dialogVisible.value = val
  if (val) {
    if (props.mode === 'edit' && props.initialData) {
      initFormData(props.initialData)
    } else {
      resetForm()
    }
  }
})

watch(() => props.initialData, data => {
  if (props.visible && props.mode === 'edit' && data) {
    initFormData(data)
  }
})

// ===== 回显数据 =====
const initFormData = (data: Product) => {
  resetImageUrlControls()
  Object.assign(localFormData, data)

  // 详情图片
  if (data.detailImages) {
    try {
      detailImageList.value = JSON.parse(data.detailImages)
      detailImageFileList.value = detailImageList.value.map((url, idx) => ({
        uid: idx,
        name: url.split('/').pop() || 'image',
        url,
        status: 'success'
      }))
    } catch {
      detailImageList.value = []
      detailImageFileList.value = []
    }
  } else {
    detailImageList.value = []
    detailImageFileList.value = []
  }

  // 标签图片
  if (data.tagsImage) {
    tagsImageFileList.value = [{
      uid: Date.now(),
      name: data.tagsImage.split('/').pop() || 'tags-image',
      url: data.tagsImage,
      status: 'success'
    }]
  } else {
    tagsImageFileList.value = []
    localFormData.tagsImage = ''
  }

  // 标签
  if (data.tags) {
    tagList.value = data.tags.split(',')
  } else {
    tagList.value = []
  }

  // 规格参数
  if (data.specifications) {
    try {
      const specs = JSON.parse(data.specifications)
      specList.value = Object.entries(specs).map(([key, value]) => ({key, value: String(value)}))
    } catch {
      specList.value = []
    }
  }

  // PDF回显
  if (data.pdfUrl) {
    let urls: string[] = []
    if (typeof data.pdfUrl === 'string' && data.pdfUrl.startsWith('[')) {
      try {
        urls = JSON.parse(data.pdfUrl)
      } catch {
        urls = [data.pdfUrl]
      }
    } else if (typeof data.pdfUrl === 'string') {
      urls = [data.pdfUrl]
    }
    pdfUrlList.value = urls
    pdfFileList.value = urls.map((url, idx) => ({
      uid: idx,
      name: url.split('/').pop() || '画册文件',
      url: url,
      status: 'success'
    }))
    localFormData.pdfUrl = JSON.stringify(urls)
  } else {
    pdfUrlList.value = []
    pdfFileList.value = []
    localFormData.pdfUrl = ''
  }

  // 视频回显
  const videoRaw = data.videoUrls
  if (videoRaw) {
    let urls: string[] = []
    if (typeof videoRaw === 'string' && videoRaw.startsWith('[')) {
      try {
        urls = JSON.parse(videoRaw)
      } catch {
        urls = []
      }
    } else if (Array.isArray(videoRaw)) {
      urls = videoRaw
    } else if (typeof videoRaw === 'string') {
      urls = [videoRaw]
    }
    videoUrlList.value = urls
    videoFileList.value = urls.map((url, idx) => ({
      uid: idx + 1000,
      name: url.split('/').pop() || 'video.mp4',
      url: url,
      status: 'success'
    }))
    localFormData.videoUrls = JSON.stringify(urls)
  } else {
    videoUrlList.value = []
    videoFileList.value = []
    localFormData.videoUrls = ''
  }

  // 视角资源回显
  const perspectiveRaw = data.perspectiveUrls
  if (perspectiveRaw) {
    let urls: string[] = []
    if (typeof perspectiveRaw === 'string' && perspectiveRaw.startsWith('[')) {
      try {
        urls = JSON.parse(perspectiveRaw)
      } catch {
        urls = []
      }
    } else if (Array.isArray(perspectiveRaw)) {
      urls = perspectiveRaw
    } else if (typeof perspectiveRaw === 'string') {
      urls = [perspectiveRaw]
    }
    perspectiveUrlList.value = urls
    perspectiveFileList.value = urls.map((url, idx) => ({
      uid: idx + 2000,
      name: url.split('/').pop() || 'perspective.jpg',
      url: url,
      status: 'success'
    }))
    localFormData.perspectiveUrls = JSON.stringify(urls)
  } else {
    perspectiveUrlList.value = []
    perspectiveFileList.value = []
    localFormData.perspectiveUrls = ''
  }
}

const resetForm = () => {
  localFormData.siteId = props.siteId
  localFormData.categoryId = undefined
  localFormData.name = ''
  localFormData.subtitle = ''
  localFormData.summary = ''
  localFormData.description = ''
  localFormData.mainImage = ''
  localFormData.images = ''
  localFormData.detailImages = ''
  localFormData.richContent = ''
  localFormData.tags = ''
  localFormData.tagsImage = ''
  localFormData.pdfUrl = ''
  localFormData.videoUrls = ''
  localFormData.perspectiveUrls = ''
  localFormData.isPublish = true
  localFormData.isTop = false
  localFormData.sortOrder = 0
  specList.value = []
  detailImageList.value = []
  detailImageFileList.value = []
  tagsImageFileList.value = []
  tagList.value = []
  pdfUrlList.value = []
  pdfFileList.value = []
  videoUrlList.value = []
  videoFileList.value = []
  perspectiveUrlList.value = []
  perspectiveFileList.value = []
  resetImageUrlControls()
  formRef.value?.resetFields()
}

const handleClose = () => {
  emit('update:visible', false)
  emit('close')
  resetForm()
}

// ===== 主图上传 =====
const MAX_IMAGE_SIZE_MB = 20

const handleBeforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isWithinSizeLimit = file.size / 1024 / 1024 <= MAX_IMAGE_SIZE_MB
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isWithinSizeLimit) {
    ElMessage.error(`图片大小不能超过 ${MAX_IMAGE_SIZE_MB}MB!`)
    return false
  }
  return true
}

const handleMainImageUpload = async (options: any) => {
  try {
    const url = await uploadMainImage(options.file)
    if (!url) {
      throw new Error('主图上传地址为空')
    }
    localFormData.mainImage = url
    ElMessage.success('主图上传成功')
    return url
  } catch (error) {
    console.error('主图上传失败:', error)
    ElMessage.error('主图上传失败')
    throw error
  }
}

// ===== 详情图片上传 =====
const handleDetailImageUpload = async (options: any) => {
  try {
    const url = await uploadDetailImage(options.file)
    if (!url) {
      throw new Error('详情图片上传地址为空')
    }
    return url
  } catch (error) {
    ElMessage.error('图片上传失败')
    throw error
  }
}

const updateDetailImagesField = () => {
  localFormData.detailImages = JSON.stringify(detailImageList.value)
}

const syncDetailImagesFromFileList = () => {
  detailImageList.value = detailImageFileList.value.flatMap(item => {
    if (item.status !== 'success' || !item.url || item.url.startsWith('blob:')) {
      return []
    }
    return [item.url]
  })
  updateDetailImagesField()
}

const handleDetailImageSuccess = (url: string, file: UploadFile) => {
  if (file.url?.startsWith('blob:')) {
    URL.revokeObjectURL(file.url)
  }
  file.url = url
  syncDetailImagesFromFileList()
  ElMessage.success('图片上传成功')
}

const getDetailImageIndex = (file: UploadFile) => {
  return detailImageFileList.value.findIndex(item => item.uid === file.uid)
}

const moveDetailImage = (file: UploadFile, offset: -1 | 1) => {
  const currentIndex = getDetailImageIndex(file)
  const targetIndex = currentIndex + offset

  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= detailImageFileList.value.length) {
    return
  }

  const nextFileList = [...detailImageFileList.value]
  const currentFile = nextFileList[currentIndex]
  nextFileList[currentIndex] = nextFileList[targetIndex]
  nextFileList[targetIndex] = currentFile
  detailImageFileList.value = nextFileList
  syncDetailImagesFromFileList()
}

const removeDetailImage = (file: UploadFile) => {
  void detailImageUploadRef.value?.handleRemove(file)
}

const handleDetailImageRemove = (_file: UploadFile, uploadFiles: UploadFile[]) => {
  detailImageFileList.value = [...uploadFiles]
  syncDetailImagesFromFileList()
}

// ===== 标签图片上传 =====
const handleTagsImageUpload = async (options: any) => {
  try {
    const url = await uploadDetailImage(options.file)
    localFormData.tagsImage = url
    tagsImageFileList.value = [{
      uid: Date.now(),
      name: options.file.name,
      url,
      status: 'success'
    }]
    options.onSuccess?.(url)
    ElMessage.success('标签图片上传成功')
  } catch {
    options.onError?.(new Error('标签图片上传失败'))
    ElMessage.error('标签图片上传失败')
  }
}

const handleTagsImageRemove = () => {
  localFormData.tagsImage = ''
  tagsImageFileList.value = []
}

// ===== 通过 URL 添加图片 =====
const closeImageUrlPopover = (target: ImageUrlTarget) => {
  imageUrlPopoverVisible[target] = false
  imageUrlInputs[target] = ''
}

const normalizeImageUrl = (value: string) => {
  const trimmedValue = value.trim()
  try {
    const url = new URL(trimmedValue)
    return url.protocol === 'http:' || url.protocol === 'https:' ? trimmedValue : ''
  } catch {
    return ''
  }
}

const getImageNameFromUrl = (url: string) => {
  try {
    const fileName = new URL(url).pathname.split('/').pop()
    return fileName ? decodeURIComponent(fileName) : 'url-image'
  } catch {
    return 'url-image'
  }
}

const applyImageUrl = (target: ImageUrlTarget) => {
  const imageUrl = normalizeImageUrl(imageUrlInputs[target])
  if (!imageUrl) {
    ElMessage.warning('请输入有效的 http 或 https 图片 URL')
    return
  }

  if (target === 'main') {
    localFormData.mainImage = imageUrl
  } else if (target === 'detail') {
    if (detailImageList.value.includes(imageUrl)) {
      ElMessage.info('该图片已添加')
      return
    }
    detailImageFileList.value.push({
      uid: Date.now(),
      name: getImageNameFromUrl(imageUrl),
      url: imageUrl,
      status: 'success'
    })
    syncDetailImagesFromFileList()
  } else {
    localFormData.tagsImage = imageUrl
    tagsImageFileList.value = [{
      uid: Date.now(),
      name: getImageNameFromUrl(imageUrl),
      url: imageUrl,
      status: 'success'
    }]
  }

  closeImageUrlPopover(target)
  ElMessage.success('图片 URL 添加成功')
}

// ===== 通用文件上传（统一使用 uploadDetailImage） =====
const handleBeforeFileUpload = (file: File, type: 'pdf' | 'video' | 'perspective') => {
  let maxSize = 20
  let isValid = false
  let errorMsg = ''

  switch (type) {
    case 'pdf':
      isValid = true
      maxSize = 50
      break
    case 'video':
      isValid = file.type.startsWith('video/')
      errorMsg = '只能上传视频文件!'
      maxSize = 100
      break
    case 'perspective':
      isValid = file.type.startsWith('image/') || file.type.startsWith('video/')
      errorMsg = '只能上传图片或视频文件!'
      maxSize = 20
      break
  }

  if (!isValid) {
    ElMessage.error(errorMsg)
    return false
  }
  if (file.size / 1024 / 1024 > maxSize) {
    ElMessage.error(`文件大小不能超过 ${maxSize}MB!`)
    return false
  }
  return true
}

const handleFileUpload = async (type: 'pdf' | 'video' | 'perspective', file: UploadRawFile) => {
  const uploadApi = uploadDetailImage // 统一使用详情图上传接口
  let urlList: Ref<string[]>
  let fileList: Ref<UploadFile[]>
  let fieldName: 'pdfUrl' | 'videoUrls' | 'perspectiveUrls'
  let successMsg: string

  switch (type) {
    case 'pdf':
      urlList = pdfUrlList
      fileList = pdfFileList
      fieldName = 'pdfUrl'
      successMsg = '画册文件上传成功'
      break
    case 'video':
      urlList = videoUrlList
      fileList = videoFileList
      fieldName = 'videoUrls'
      successMsg = '视频上传成功'
      break
    case 'perspective':
      urlList = perspectiveUrlList
      fileList = perspectiveFileList
      fieldName = 'perspectiveUrls'
      successMsg = '视角资源上传成功'
      break
    default:
      throw new Error('未知类型')
  }

  try {
    const url = await uploadApi(file)
    urlList.value.push(url)
    localFormData[fieldName] = JSON.stringify(urlList.value)
    const currentFile = fileList.value.find(item => item.uid === file.uid)
    if (currentFile) {
      currentFile.name = file.name
      currentFile.url = url
      currentFile.status = 'success'
    } else {
      fileList.value.push({
        uid: file.uid,
        name: file.name,
        url,
        status: 'success'
      })
    }
    ElMessage.success(successMsg)
    return url
  } catch (error) {
    ElMessage.error(`${type} 上传失败`)
    throw error
  }
}

const handleFileRemove = (type: 'pdf' | 'video' | 'perspective', file: UploadFile) => {
  let urlList: Ref<string[]>
  let fileList: Ref<UploadFile[]>
  let fieldName: 'pdfUrl' | 'videoUrls' | 'perspectiveUrls'

  switch (type) {
    case 'pdf':
      urlList = pdfUrlList
      fileList = pdfFileList
      fieldName = 'pdfUrl'
      break
    case 'video':
      urlList = videoUrlList
      fileList = videoFileList
      fieldName = 'videoUrls'
      break
    case 'perspective':
      urlList = perspectiveUrlList
      fileList = perspectiveFileList
      fieldName = 'perspectiveUrls'
      break
    default:
      return
  }

  const index = fileList.value.findIndex(f => f.uid === file.uid)
  if (index > -1) {
    fileList.value.splice(index, 1)
  }

  const urlIndex = urlList.value.findIndex(url => url === file.url)
  if (urlIndex > -1) {
    urlList.value.splice(urlIndex, 1)
  }
  localFormData[fieldName] = urlList.value.length > 0 ? JSON.stringify(urlList.value) : ''
}

const removePdfUploadFile = (file: UploadFile) => {
  pdfUploadRef.value?.handleRemove(file)
}

// ===== 规格操作 =====
const addSpec = () => {
  specList.value.push({key: '', value: ''})
}
const removeSpec = (index: number) => {
  specList.value.splice(index, 1)
}
const moveSpec = (index: number, direction: 'up' | 'down') => {
  const targetIndex = direction === 'up' ? index - 1 : index + 1
  if (targetIndex < 0 || targetIndex >= specList.value.length) return

  const [spec] = specList.value.splice(index, 1)
  specList.value.splice(targetIndex, 0, spec)
}

// ========== 提交表单 ==========
const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    const valid = await formRef.value.validate()
    if (!valid) return
    submitting.value = true

    // 规格参数 → JSON
    const specificationsObj: Record<string, any> = {}
    specList.value.forEach(spec => {
      if (spec.key && spec.key.trim()) {
        specificationsObj[spec.key.trim()] = spec.value
      }
    })
    localFormData.specifications = JSON.stringify(specificationsObj)

    // 标签 → 逗号分隔
    localFormData.tags = tagList.value.join(',')

    // 详情图片 → JSON
    localFormData.detailImages = detailImageList.value.length > 0
        ? JSON.stringify(detailImageList.value)
        : ''

    // 注意：pdfUrl、videoUrls、perspectiveUrls 已在 handleFileUpload 中维护为 JSON 字符串

    emit('submit', {...localFormData} as Product)
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped lang="scss">
.dialog-content {
  max-height: 60vh;
  overflow-y: auto;
  padding: 20px 24px;
}

.form-section {
  margin-bottom: 28px;
  border-bottom: 1px solid #f0f0f0;
}

.form-section:last-child {
  border-bottom: none;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding-left: 8px;
  border-left: 3px solid #409eff;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.section-title .el-icon {
  font-size: 18px;
  color: #409eff;
}

.main-image-upload {
  width: 100%;
}

.detail-images-upload {
  width: 100%;
}

.detail-image-card {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 6px;
}

.detail-image-card__thumbnail {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-image-card__actions {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 4px;
  background: rgba(0, 0, 0, 0.58);
}

.detail-image-card__action.el-button {
  margin-left: 0;
}

.detail-image-card__delete {
  color: #f56c6c;
}

.image-upload-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.url-image-popover-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}

.url-image-popover-actions .el-button {
  margin-left: 0;
}

.avatar-uploader {
  width: 120px;
  height: 120px;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  transition: all 0.3s;
  overflow: hidden;
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.main-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.spec-item-content {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.spec-key {
  flex: 1;
  min-width: 140px;
}

.spec-value {
  flex: 2;
  min-width: 200px;
}

.spec-actions {
  display: flex;
  flex-shrink: 0;
  gap: 4px;

  :deep(.el-button) {
    margin-left: 0;
  }
}

.add-spec-btn {
  margin-top: 8px;
}

.file-upload-wrapper {
  width: 100%;

  :deep(.el-upload) {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  :deep(.el-upload-list) {
    margin-top: 8px;
  }
}

.pdf-file-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 4px 8px;
}

.pdf-file-link,
.pdf-file-pending {
  display: inline-flex;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
  line-height: 24px;
  word-break: break-all;
}

.pdf-file-link {
  color: #409eff;
  text-decoration: none;
}

.pdf-file-link:hover {
  text-decoration: underline;
}

.pdf-file-pending {
  color: #909399;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .spec-item-content {
    flex-wrap: wrap;
  }
  .spec-key, .spec-value {
    flex: 1 1 100%;
    min-width: 100%;
  }
}
</style>

<style>
.product-dialog .el-dialog__header {
  padding: 20px 24px 10px 24px;
  border-bottom: 1px solid #e8eef2;
}

.product-dialog .el-dialog__title {
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.product-dialog .el-dialog__body {
  padding: 0;
  max-height: 70vh;
  overflow-y: auto;
}

.product-dialog .el-dialog__footer {
  border-top: 1px solid #e8eef2;
  padding: 16px 24px;
  background-color: #fafafa;
  border-radius: 0 0 8px 8px;
}
</style>
