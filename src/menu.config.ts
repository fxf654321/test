/**
 * 后台菜单的静态配置。
 * 顶部菜单决定业务分区，children 定义每个分区下的侧边菜单。
 * id 必须保持唯一，path 应与路由表中的地址一致，sort 控制显示顺序。
 */
import type {TopMenu} from '@/types/menu'

export const staticMenu: TopMenu[] = [
    {
        id: 'site',
        name: '站点运营',
        icon: 'Platform',
        sort: 1,
        children: [
            {id: 'site-config', name: '站点配置', path: '/site-config', icon: 'Setting', sort: 1},
            // 新增：分类管理
            {id: 'category', name: '分类管理', path: '/category', icon: 'Menu', sort: 2},
            {id: 'seo', name: 'SEO优化', path: '/seo', icon: 'Search', sort: 3},
            {id: 'product', name: '产品管理', path: '/product', icon: 'Goods', sort: 4},
            {id: 'attachment-manage', name: '附具管理', path: '/attachment-manage', icon: 'Paperclip', sort: 5},
            {id: 'tagged-product', name: '标签产品管理', path: '/tagged-product', icon: 'CollectionTag', sort: 6},
            {id: 'resource', name: '资源管理', path: '/resource', icon: 'Picture', sort: 7},
        ]
    },
    {
        id: 'content',
        name: '内容中心',
        icon: 'Files',
        sort: 2,
        children: [
            {id: 'navs', name: '导航管理', path: '/navs', icon: 'Link', sort: 1},
            {id: 'banners', name: '轮播管理', path: '/banners', icon: 'Picture', sort: 2},
            {id: 'accordion', name: '首页多功能模块', path: '/accordion-manage', icon: 'Menu', sort: 3},
            {id: 'features', name: '特色管理', path: '/features', icon: 'Star', sort: 4},
            {id: 'news', name: '资讯管理', path: '/news-manage', icon: 'Notebook', sort: 5},
            {id: 'fact', name: '企业数据模块', path: '/fact-manage', icon: 'DataBoard', sort: 6},
            {id: 'scroll-row', name: '电影墙模块', path: '/scroll-row-manage', icon: 'Film', sort: 7},
            {id: 'recycle', name: '公共数据模块', path: '/recycle-manage', icon: 'Refresh', sort: 8},
            {id: 'service', name: '服务支持', path: '/service', icon: 'Headset', sort: 9},
            {id: 'about', name: '关于我们', path: '/about', icon: 'InfoFilled', sort: 10},
            {id: 'company-honor', name: '公司荣誉', path: '/company-honor', icon: 'Medal', sort: 11},
            {id: 'background-manage', name: '背景管理', path: '/background-manage', icon: 'PictureFilled', sort: 12},
            {id: 'customer-cases', name: '客户案例', path: '/customer-cases', icon: 'Briefcase', sort: 13},
            {id: 'article-content', name: '文章发布', path: '/content', icon: 'Document', sort: 14},

        ]
    },
    {
        id: 'customer',
        name: '客户中心',
        icon: 'Service',
        sort: 3,
        children: [
            {id: 'messages', name: '在线留言', path: '/online-messages', icon: 'ChatLineRound', sort: 1},
        ]
    },
    {
        id: 'user',
        name: '用户中心',
        icon: 'User',
        sort: 4,
        children: [
            {id: 'user-mgmt', name: '用户管理', path: '/user-management', icon: 'UserFilled', sort: 1},
        ]
    },
    {
        id: 'system',
        name: '系统设置',
        icon: 'Tools',
        sort: 5,
        children: [
            {id: 'system-config', name: '系统配置', path: '/system', icon: 'Tools', sort: 1},
        ]
    }
]
