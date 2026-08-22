import type { Component } from 'vue'
import {
  IconApps,
  IconAttachment,
  IconBarChart,
  IconBook,
  IconCustomerService,
  IconDashboard,
  IconEdit,
  IconFile,
  IconHome,
  IconImage,
  IconInfoCircle,
  IconLink,
  IconMessage,
  IconRefresh,
  IconSearch,
  IconSettings,
  IconStar,
  IconStorage,
  IconTags,
  IconTrophy,
  IconUser,
  IconUserGroup,
  IconVideoCamera,
} from '@arco-design/web-vue/es/icon'

/**
 * 静态菜单沿用 Element Plus 的图标标识；该映射将其转换为 Arco 图标组件。
 * 未定义的标识回退为应用图标，保证后续新增菜单不会导致导航渲染失败。
 */
const iconMap: Record<string, Component> = {
  Platform: IconApps,
  Setting: IconSettings,
  Menu: IconApps,
  Search: IconSearch,
  Goods: IconStorage,
  Paperclip: IconAttachment,
  CollectionTag: IconTags,
  Picture: IconImage,
  Files: IconFile,
  Link: IconLink,
  Star: IconStar,
  Notebook: IconBook,
  DataBoard: IconBarChart,
  Film: IconVideoCamera,
  Refresh: IconRefresh,
  Headset: IconCustomerService,
  InfoFilled: IconInfoCircle,
  Medal: IconTrophy,
  PictureFilled: IconImage,
  Briefcase: IconUserGroup,
  Document: IconEdit,
  Service: IconCustomerService,
  ChatLineRound: IconMessage,
  User: IconUser,
  UserFilled: IconUser,
  Tools: IconSettings,
  Odometer: IconDashboard,
}

export const arcoNavigationIcons = iconMap
export const defaultNavigationIcon = IconHome
