# YOLO\-Motor\-技术方案\-v1\.0

# YOLO Motor 独立站技术方案

域名：yolo\-motor\.com
版本：v1\.0，技术设计基线
编制日期：2026 年 12 月 14 日（北京时间）
适用读者：项目负责人、开发人员、部署运维人员

本方案以提高非洲客户的实际访问速度为第一目标，覆盖车辆展示、具体库存、咨询获客、新闻和管理后台，并为后续在线对话、报价、订单和付款保留扩展路径。生产服务器建议在用户提供的两款搬瓦工套餐中选择 8 GB 档；机房以目标非洲国家的实测结果决定，LA DC9 暂作为候选。

本文件是独立技术文档，不是已完成部署或已购买服务的证明。数据库为建议逻辑设计；最终物理表、字段和版本须在项目初始化后通过 Payload 配置及迁移锁定。截图价格为用户提供的报价，其他产品能力按文中官方资料核对；套餐库存、续费价和具体权限在实施时复核。

## 1\. 已确定事项与实施范围

|项目|当前状态与决定|
|---|---|
|首要目标|非洲客户访问快，重点关注手机端首屏、图片和咨询提交|
|域名|yolo\-motor\.com；在 NameSilo 注册和续费，继续保留|
|网站加速|Cloudflare DNS、反向代理和 CDN；素材存储建议使用 R2|
|服务器供应商|搬瓦工；两款截图套餐二选一，建议 8 GB 档|
|机房|此前考虑 LA DC9；尚无非洲网络实测，暂不定为最终最优|
|语言|第一版英文和中文；可扩展法语、阿拉伯语等，是否增加待市场确定|
|车辆数据|同时管理车型、配置版本和具体库存车|
|客户评价|管理员录入已收集的评价，并发布回复|
|运营位置|中国大陆；管理体验需要可用，但客户前台性能优先|
|企业邮箱|初步考虑 Exchange；需确认是 Microsoft 365 Exchange Online 还是其他托管方式|
|非洲预热|先列出可行方案、费用条件和验收方式，尚未选定付费方案|
|优先国家与流量|待定；不可用“整个非洲”作为单一测速样本|

第一版包含：首页、车辆列表与详情、库存展示、车辆对比、新闻、关于我们、客户评价、联系我们、咨询表单、管理后台、导航、多设备适配及深浅主题。先不增加访客注册、公开评论、自建实时聊天和在线收款；这些属于后续阶段，避免额外脚本和服务拖慢首版。

## 2\. 技术选型与职责

|层次|采用方案|作用与实施边界|
|---|---|---|
|前台|Next\.js App Router、React|服务端输出公开内容，交互组件按需加载|
|样式|Tailwind CSS、少量自定义 CSS|手机优先、响应式布局、深浅主题|
|业务语言|TypeScript，严格类型检查|前台、接口、后台定制共用主要语言|
|后端和后台|Payload CMS、Next\.js Route Handlers|数据管理、权限及发布；咨询等走专用业务入口|
|数据库|PostgreSQL、@payloadcms/db\-postgres|主业务数据库；由 Payload 管理其模型和迁移|
|界面多语言|next\-intl、JSON 翻译资源|导航、按钮、错误提示、日期及数字格式|
|内容多语言|Payload Localization|车辆文案、新闻、页面、SEO 等内容翻译|
|图片|R2、@payloadcms/storage\-s3、Sharp|文件存储、预生成尺寸和格式、CDN 分发|
|表单|原生表单或 React 表单组件、服务端校验|不能用前端类型检查替代后端验证|
|任务|PostgreSQL 持久任务／通知 outbox|通知、图片处理、缓存失效、预热；支持重试|
|部署|Docker Compose、Nginx、CI 构建|应用与数据库先同机；构建尽量在 CI 完成|
|防护与统计|Cloudflare、防滥用校验、性能与错误监控|规则、权限和数据采集需要单独配置|

Payload 提供后台、认证、权限和接口，PostgreSQL 适配器内部使用 Drizzle 和 node\-postgres。业务数据以 Payload 配置为主要模型来源；不再让另一套 ORM 独立维护同一组表。复杂约束通过审核后的迁移补充。[Payload 官方介绍](https://payloadcms.com/docs/getting-started/what-is-payload)、[PostgreSQL 适配器](https://payloadcms.com/docs/database/postgres)

开发人员仍需理解 HTML、CSS、JavaScript 和 SQL。TSX 是 TypeScript 中表达 React 页面结构的文件形式，不是额外的一套后端语言。Python、PHP、Redis、独立搜索集群和 Kubernetes 暂不加入首版；只有实际需求或测量证明必要时再引入。

### 2\.1 版本与开发环境

建议使用 Ubuntu Server 24\.04 LTS、Node\.js 24 的受支持版本、Payload 当前稳定版及其兼容的 Next\.js 版本、PostgreSQL 17 当前维护版本。此处是版本系列建议，不是已验证的精确依赖组合。初始化时生成 versions\.md，记录 Node、pnpm、Next、React、Payload、数据库、镜像 digest 及锁定文件。

截至编制日，Payload 安装文档列出的 Node 范围含 ^24\.22\.3，Next\.js 范围含 16\.4\.5 至 17\.0\.0 之前版本；实施时以所选 Payload 发行版要求复核，不能直接把全部依赖升级到各自最新版本。[兼容要求](https://payloadcms.com/docs/getting-started/installation)

Ubuntu 24\.04 LTS 和 PostgreSQL 17 均处于官方支持期。保留定期补丁窗口；数据库跨大版本升级需单独制定迁移和回退方案。[Ubuntu 维护周期](https://documentation.ubuntu.com/release-notes/24.04/)、[PostgreSQL 版本政策](https://www.postgresql.org/support/versioning/)

## 3\. 系统架构与访问路径

![image\.png](图片和附件/image.png)

客户访问 yolo\-motor\.com，经 Cloudflare 到网站；公开图片使用 media\.yolo\-motor\.com，命中边缘缓存时无需访问搬瓦工应用。图片未命中时由 R2 提供。咨询提交、管理登录及业务写入经 Nginx 到 Node\.js 应用，再访问 PostgreSQL。

|请求|主要路径|加速重点|
|---|---|---|
|车辆图片、Logo、静态字体|客户 → Cloudflare 缓存 → R2／静态文件|压缩、固定尺寸、长缓存、地区验证|
|首页、新闻、车型内容|客户 → Cloudflare → Next\.js 页面缓存|预渲染和发布后更新；边缘 HTML 缓存需专门验证|
|搜索筛选、库存状态|客户 → 应用 → 数据库|查询索引、分页、明确数据新鲜度|
|咨询提交|客户 → 动态接口 → 数据库|减少外部同步调用，入库后异步通知|
|管理后台|管理员 → 认证／访问防护 → Payload|私有数据禁止共享缓存|

第一阶段采用一个代码仓库、一个 Next\.js＋Payload 应用和一个数据库。任务执行器可复用同一镜像并使用独立进程；资源受限时限制任务并发。以后拆分应用、任务和数据库时，保持接口及数据所有权清晰。

## 4\. 搬瓦工服务器二选一

### 4\.1 截图参数与选择

|参数|A：4 GB 档|B：8 GB 档|
|---|---|---|
|RAID\-10 SSD|80 GB|160 GB|
|内存|4 GB|8 GB|
|CPU|4 x，按截图标注|6 x，按截图标注|
|月流量|3 TB|5 TB|
|端口速率|2\.5 Gigabit|5 Gigabit|
|年付价格|USD 549\.99|USD 879\.99|
|年付折算每月|USD 45\.83|USD 73\.33|
|建议定位|预算优先的小规模首版|正式生产建议，资源余量更大|

B 比 A 每年多 USD 330，约每月多 USD 27\.50。建议选择 B，为数据库、后台图片处理、任务及部署更新保留余量。若访问量较低、图片主要经 R2/CDN 分发、构建放在 CI，A 也可以作为起步方案；是否够用需要真实工作负载验证。

这些参数只取自用户截图；截图没有提供完整产品名、产品 ID、CPU 分配规则和可选机房。搬瓦工官网还存在其他参数不同的系列，因此不能仅凭相近内存认定为同一产品。购买前核对具体产品、DC9 可选性、迁移规则、续费价、税费和流量计费口径。[搬瓦工官方服务说明](https://bandwagonhost.com/)

**8 GB 和 5 Gbps 不等于非洲网页一定更快。** 内存不足或 CPU 繁忙时升级能改善性能；线路距离、移动运营商互联、图片体积及缓存未命中造成的延迟，需要分别解决。端口标称速率也不能视为每位客户的保证下载速率。

### 4\.2 机房与非洲速度

测试应覆盖每个优先国家至少两家主要运营商，包含移动网络和实际晚高峰。比较 DNS、TLS、首字节时间、冷缓存、热缓存、图片下载、咨询提交及错误率。若套餐不能迁移、也无法测试候选地址，应把这种不确定性纳入购买决定。

### 4\.3 生产配置原则

采用无桌面的 Ubuntu Server，Nginx 处理 HTTPS 和反向代理。数据库仅开放容器私网，不向公网暴露 5432；Node\.js 端口不直接公开；SSH 使用密钥并限制管理入口。Docker 持久卷保存数据库和必要应用缓存，日志设置轮转。

不要在小内存生产机上同时执行完整构建、大批图片转换和数据库备份。B 档先保证至少约 20% 可用内存余量，记录峰值后再调整容器资源；这是运行目标，不是占用保证。4 GB 档更应采用外部构建、串行处理图片和保守数据库连接池。[Next\.js 自托管建议](https://nextjs.org/docs/app/guides/self-hosting)

## 5\. Cloudflare 与非洲访问提速

### 5\.1 目标与能力边界

目标是让非洲客户尽可能从质量良好的边缘路径获得小体积素材，并减少页面回源。Cloudflare 在非洲有网络节点，但实际服务节点由网络路由决定；某国有节点不代表该国所有运营商都必定接入当地节点。[Cloudflare 网络地图](https://www.cloudflare.com/network/)

常规 CDN 按请求填充服务该请求的数据中心缓存。上传文件到 R2，并不会自动把全部素材复制进所有非洲边缘缓存。从中国或美国执行预热，也不能保证非洲节点缓存已填充；单次检测到 HIT 不证明所有国家均已加速。[缓存基本机制](https://developers.cloudflare.com/cache/get-started/)

### 5\.2 三种方案

|方案|实现与作用|费用和限制|
|---|---|---|
|基础 CDN，首版必做|R2 自定义域名、图片优化、正确缓存头、公开资源缓存规则|按所选套餐及 R2 用量付费；首次请求仍可能冷缓存|
|区域主动预热，建议试点|内容发布后由目标国家／邻近区域的外部探针 GET 重点文件，记录服务节点并复查|探针服务或区域小主机费用、请求费；只提高相关路径命中概率|
|Enterprise Prefetch|使用官方 Prefetch URLs 与 manifest，在服务请求时预取指定资源|Enterprise 才提供；合同报价，需确认地域和对象限制，非全非洲永久驻留承诺|

官方 Prefetch 需要启用功能并配置清单；清单中的页面不会自动连带预取其全部图片和脚本。它不是普通套餐可直接调用的“向所有非洲节点推送文件”接口。[Prefetch URLs 官方说明](https://developers.cloudflare.com/speed/optimization/content/prefetch-urls/)

Tiered Cache 能减少下层未命中时对源站的重复请求；其作用是优化取回路径。Cache Reserve 是上层持久缓存，不能替代指定非洲地区的部署。R2 自定义域名直连的公共桶不使用 Cache Reserve，因此本方案不把 Cache Reserve 当作 R2 素材加速的必购项。具体 Smart Shield／分层能力与定价按账户可购项复核。[Tiered Cache](https://developers.cloudflare.com/cache/how-to/tiered-cache/)、[Cache Reserve](https://developers.cloudflare.com/cache/advanced-configuration/cache-reserve/)

### 5\.3 预热执行设计

1. 发布后生成版本化资源清单：Logo、首页主图、常用 CSS／JS、热门车型的手机和桌面图片；先限制在约 100–300 个文件，具体数量按成本和收益调整。

2. 从已选目标国家的合法探针／测试机器，对实际公开域名执行限速 GET；不能只测源站 IP，也不能只改请求头来模拟地理位置。

3. 记录 UTC 时间、URL、大小、响应码、CF\-Cache\-Status、Age、CF\-Ray 节点后缀、TTFB 和总耗时；CF\-Ray 只作为观测证据，不是路由保证。

4. 使用相同资源 URL 再次 GET，比较首轮和复查结果；探针缓存不能代替 Cloudflare 缓存，需避免本地缓存干扰。

5. 发布时预热变更资源；定期补热只针对热门素材，并控制请求量。缓存可能在 TTL 到期前被驱逐，实际补热频率由命中率决定。

6. 只有多国、多运营商和真实用户数据证明有收益时，扩大范围或升级付费能力。预热是部署流程中的任务设计，本次不创建定时服务。

如果需要严格的“首次访问也必须低延迟”或确定的地域内容驻留，应另行评估区域源站或商业交付合同。是否采用，以目标国家冷缓存实测和费用为依据，不能只靠反复预热承诺。

### 5\.4 缓存规则基线

|内容|建议策略|更新处理|
|---|---|---|
|带内容哈希的图片／字体／静态文件|public，max\-age=31536000，immutable|内容改变生成新 URL；旧资源延后清理|
|未带版本号的图片|过渡性短缓存，尽快改为版本化 URL|精准清理；避免长期缓存同一 URL 的新内容|
|Next\.js 公开页面|首版优先使用 Next\.js 预渲染／ISR|发布后按标签或路径更新缓存|
|Cloudflare HTML 缓存|作为专项优化，仅针对已验证的匿名响应|同时处理语言、Cookie、查询参数和 RSC 响应差异|
|实时库存与价格查询|动态读取或明确约定极短有效期|页面允许提示更新时间；提交时服务端再校验|
|/admin、认证、预览、咨询、订单接口|private、no\-store，禁止共享缓存|不能用全站 Cache Everything 覆盖|
|404 与错误响应|明确短 TTL 或禁止缓存|防止新发布页面长期出现旧 404|

Cloudflare 默认不缓存 HTML 和 JSON；默认文件类型及缓存头都会影响结果。首版不要直接套用全站 HTML 缓存，以免后台数据泄露、语言串页或把 React Server Components 响应当成 HTML 缓存。[默认缓存行为](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/)

## 6\. R2、图片与素材管理

### 6\.1 存储和域名

公开发布素材放 yolo\-public\-media 桶，绑定 media\.yolo\-motor\.com；合同、客户附件、评价授权凭证和待发布原图放独立私有桶。私有文件通过服务端鉴权或短期签名 URL 访问，不能只用“隐藏链接”保护。备份放另一个私有存储位置。

生产分发使用自定义域名，不使用 r2\.dev 开发地址。R2 自定义域名支持 Cloudflare 缓存；绑定由 R2 流程生成，DNS 目标应按控制台填写，不把 S3 API endpoint 当作面向客户的图片域名。[R2 公共桶与自定义域名](https://developers.cloudflare.com/r2/buckets/public-buckets/)

LA DC9 的 Node\.js 应用通过 @payloadcms/storage\-s3 接入 R2，使用独立桶权限和服务端凭据；@payloadcms/storage\-r2 面向 Workers 原生绑定。[Payload 存储适配器](https://payloadcms.com/docs/upload/storage-adapters)

R2 建桶不能因为操作人员在中国或应用在洛杉矶就默认选择该方向。目标市场确定后评估 Location Hint；西欧可作为待测试选项。当前官方提示列表没有“非洲”选项，而且提示是尽力选择，不能保证驻留位置。R2 的源数据位置与边缘缓存位置是两件事。[R2 数据位置](https://developers.cloudflare.com/r2/reference/data-location/)

### 6\.2 图片流水线

上传 → 校验真实格式与大小 → 私有暂存 → 去除不需要的元数据 → 生成标准尺寸 → 运营预览 → 发布到公共路径 → 更新页面 → 区域验证。

建议生成 480、800、1200、1600 px 宽度的适用图片，提供 WebP，并按浏览器支持选择 AVIF／JPEG 回退。首版控制并发，避免批量转换挤占网页服务。文件名包含内容哈希；使用 srcset 和 sizes，手机不下载原始大图。

首页主图优先加载，首屏下方懒加载；图片预留宽高，减少页面跳动；详情图库分批加载。桌面和手机按实际展示尺寸供图。视频采用独立流媒体或专门方案评估，不把大视频自动播放作为首屏默认体验。

建议初始预算：列表缩略图 30–100 KB、手机详情图 80–180 KB、主图尽量不超过约 250 KB。尺寸与画质以实际车辆细节验证，这些是项目预算而非格式保证。第一屏传输体积争取不超过 1 MB，非必要第三方脚本延后加载。

素材必须有来源及使用权限。删除采用延迟清理：先检查引用、确认已从页面移除，再清理公共对象和缓存；不得直接删除仍被车型、新闻或历史报价引用的文件。

## 7\. 域名、DNS、证书和邮箱

### 7\.1 NameSilo 与 Cloudflare 的分工

保留 yolo\-motor\.com 作为主域名，不需要为加速更换注册商。NameSilo 负责域名所有权、续费、注册锁和注册局 DS 记录；Cloudflare 负责权威 DNS、网站代理和缓存。两者可以配合使用；已接入 Cloudflare 的域名无需重复迁移。

账户归公司控制，启用 MFA、恢复码和自动续费，另设独立到期提醒。域名恢复邮箱应独立于该域名，避免网站或邮箱故障时无法找回账户。新购其他后缀仅用于品牌保护，有明确需求后再决定。

若尚未切换 Nameserver，先完整导出旧 DNS，复制网站、邮箱和验证记录，再在 NameSilo 填写 Cloudflare 分配的 Nameserver。若原来启用 DNSSEC，按迁移流程处理旧 DS；新 DNS 稳定后在 Cloudflare 启用 DNSSEC，并把匹配 DS 写入 NameSilo。错误的 DS 可能导致解析失败。[Cloudflare 接入流程](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)、[NameSilo DS 设置](https://www.namesilo.com/support/v2/articles/domain-manager/ds-records)

### 7\.2 建议 DNS 和 URL 规划

|主机名／记录|用途与目标|代理与说明|
|---|---|---|
|@，A／适用时 AAAA|yolo\-motor\.com → 搬瓦工地址|网站启用代理；仅在源站确实支持时配置 AAAA|
|www，CNAME|指向主站，统一跳转到根域名|启用代理，保留路径及查询参数|
|media|由 R2 自定义域名绑定生成|用于公共素材的缓存分发|
|staging|测试环境|认证保护；noindex；独立数据库和桶|
|@，MX|按邮箱服务商提供的值|邮件记录不走网站 HTTP 代理|
|@，TXT|所有权验证、SPF|一个域名维护一条合并后的 SPF 记录|
|selector\.\_domainkey|DKIM，按邮箱服务商配置|CNAME 如适用，使用 DNS only|
|\_dmarc，TXT|邮件策略与报告地址|验证发件对齐后逐步收紧策略|
|autodiscover|按 Exchange 类型配置|如为邮箱 CNAME，使用 DNS only|

第一版后台使用 https://yolo\-motor\.com/admin，API 使用同域路径，不额外暴露 api 子域。公开内容使用 /en/ 和 /zh/，主域根路径统一导向默认英文；对搜索引擎保留稳定、可直接访问的语言 URL。管理后台和 API 排除在语言重写之外。

以上是建议记录表，未提供真实服务器 IP、邮箱租户值和现网 DNS 导出，不能直接照抄为生产记录。

### 7\.3 TLS 和企业邮箱

Cloudflare 使用 Full \(strict\)，源站部署匹配域名且未过期的证书，可选自动续期的公开 CA 或 Cloudflare Origin CA。Origin CA 用于 Cloudflare 到源站链路，不等同于浏览器普遍信任证书。启用 HTTPS 重定向；HSTS 在全站 HTTPS 验证后开启。[Full \(strict\) 要求](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/)

企业邮箱和网站自动发信分开配置：sales@yolo\-motor\.com 等地址是收件和人工回复渠道；网站通知通过受控发件身份发送。Reply\-To 可以指向经校验的客户邮箱，From 不能随意伪造客户地址。

如果采用 Exchange Online，可评估 Microsoft Graph sendMail，按最小权限限制专用邮箱；如为其他托管 Exchange，先核对其支持的现代认证或邮件接口。Graph 接受请求不等于邮件已送达，需要记录状态并监控退信及限流。[Microsoft Graph 发信说明](https://learn.microsoft.com/en-us/graph/api/user-sendmail?view=graph-rest-1.0)

## 8\. 数据库规则与关系

以下使用英文逻辑表名和建议 SQL 类型，便于交接。Payload 的关系、数组、多语言、版本和会话可能生成附属表；实际命名及列类型以其适配器和迁移为准，不直接执行本章作为手写建表脚本。需准确金额时使用经验证的精确数值列映射，或采用最小货币单位整数方案，避免默认浮点字段导致金额误差。建议金额列为 numeric\(20,4\)，提交时按币种允许的小数位校验；支付接口按其要求转换最小货币单位。

统一约定：主键建议 uuid；时间用 timestamptz 并按 UTC 保存，界面按用户时区显示；created\_at、updated\_at 通用。外键禁止悬空；已被咨询或订单使用的记录优先归档，删除策略须逐项定义。语言内容使用 localized 字段；国家和币种使用标准代码，首版字典可放受版本管理的配置中。

品牌 1 → 多车型；车型 1 → 多配置版本；配置版本 1 → 多库存车。咨询 1 → 多咨询项、跟进记录和通知。媒体通过关联记录连接车型、配置或库存车。配置参数属于配置版本，VIN、实车颜色和里程属于库存车。

|数据对象|建议 Payload 映射|必要性|
|---|---|---|
|admin\_users、brands、vehicle\_models、vehicle\_trims、vehicle\_units|Collections|首版核心|
|media、vehicle\_media|Upload Collection、关系 Collection／数组|首版核心|
|inquiries、inquiry\_items、inquiry\_followups|Collections／嵌套数组，约束明确|首版核心|
|news\_categories、news\_posts、testimonials、pages|Collections|首版核心|
|site\_settings、navigation|Globals，导航内部使用数组|首版核心；不强制各建独立平面表|
|redirects、audit\_logs、notification\_outbox|Collections／受控任务表|上线需要|
|warmup\_runs、warmup\_results|任务日志或日志平台|采用主动预热时增加|

### 8\.1 管理员与品牌

|表／字段|建议类型|规则|
|---|---|---|
|admin\_users\.id|uuid|主键|
|email|varchar\(254\)|必填，规范化，唯一|
|display\_name|varchar\(100\)|必填|
|role|enum／varchar|super\_admin、content\_editor、sales、viewer|
|is\_active|boolean|禁用后撤销会话；服务端验证|
|认证、会话、重置凭据|Payload 管理|不自建明文密码列；敏感字段不公开|
|brands\.id|uuid|主键|
|code|varchar\(50\)|唯一、稳定业务编码|
|name、description|localized text|名称必填；介绍可选|
|slug|varchar\(120\)|唯一；改动生成跳转|
|logo\_media\_id|uuid FK|可选，关联媒体|
|sort\_order、is\_active|integer、boolean|排序和前台可用性|

### 8\.2 车型与配置版本

|表／字段|建议类型|规则|
|---|---|---|
|vehicle\_models\.id|uuid|主键|
|brand\_id|uuid FK|必填，关联 brands|
|code、slug|varchar|各自唯一；避免名称改动影响关联|
|name、summary、description|localized text／rich text|发布前验证所选语言必需内容|
|body\_type|enum|SUV、sedan、pickup、van、其他|
|publication\_status|enum|draft、published、archived|
|cover\_media\_id、published\_at|uuid FK、timestamptz|发布信息；媒体需可公开|
|vehicle\_trims\.id、model\_id|uuid、uuid FK|配置主键及所属车型|
|trim\_code|varchar\(80\)|唯一|
|model\_year、name|smallint、localized text|年款及版本名称|
|energy\_type|enum|petrol、diesel、BEV、PHEV、HEV、其他|
|transmission、drive\_type|enum／varchar|变速箱和驱动方式|
|steering\_side、seats|enum、smallint|LHD／RHD；座位数为正整数|
|length\_mm、width\_mm、height\_mm、wheelbase\_mm|integer|毫米；允许未知，禁止负数|
|engine\_displacement\_ml、power\_kw|integer、numeric|燃油及动力参数；按能源类型适用|
|battery\_kwh、range\_km、range\_standard|numeric、integer、enum|电池、续航、CLTC／WLTP 等测试口径|
|charging\_connector、charge\_time\_minutes|varchar、integer|如适用；快慢充条件分别记录|
|reference\_price、currency、price\_basis|numeric\(20,4\)、char\(3\)、enum|可选参考价；币种及 FOB／CIF／其他口径|
|publication\_status、sort\_order|enum、integer|与库存销售状态分开|

常用筛选、对比参数为结构化字段；长尾配置可用经过 schema 校验的 JSON 或配置项数组补充。未知值用 null，不能用 0 冒充。车辆对比至少注明版本年款、单位、价格口径和续航测试标准。

### 8\.3 具体库存车

|字段|建议类型|规则|
|---|---|---|
|id、trim\_id|uuid、uuid FK|必填，关联具体配置|
|stock\_no|varchar\(80\)|必填、唯一；公开车辆编号|
|vin|varchar\(32\)|可空；有值时唯一，内部默认不公开完整值|
|exterior\_color、interior\_color|varchar|实车颜色，可关联标准颜色字典|
|condition\_type|enum|new、used；不等同发布状态|
|mileage\_km、manufactured\_on、first\_registered\_on|integer、date、date|里程非负；后两项按业务选填|
|location\_country、location\_city|char\(2\)、varchar|内部所在地与前台展示位置分开|
|availability|enum|available、reserved、sold、unavailable|
|logistics\_status|enum|at\_origin、in\_transit、at\_destination，按需启用|
|publication\_status|enum|draft、published、archived|
|asking\_price、currency、price\_basis|numeric\(20,4\)、char\(3\)、enum|金额非负；询价状态不填虚假 0 元价|
|price\_visibility|enum|public、inquiry\_only|
|condition\_summary、inspection\_media\_id|localized text、uuid FK|车况说明、检测文件；分别控制访问|
|cost\_amount、supplier\_ref、internal\_notes|numeric、varchar、text|内部字段，销售／管理员按权限读取|
|reserved\_until、sold\_at|timestamptz|与状态一致；预留到期处理要幂等|

一台库存车只存一份当前销售状态。未来订单预留、成交和取消必须通过事务及条件更新完成，避免两个销售同时售出同一台车；后台手动操作也走相同业务服务。

### 8\.4 媒体与图片关联

|表／字段|建议类型|规则|
|---|---|---|
|media\.id、storage\_key|uuid、varchar|主键；对象路径唯一|
|bucket\_scope、visibility|enum、enum|public／private；发布前不得泄露私有原图|
|mime\_type、byte\_size、width、height|varchar、bigint、integer|上传时检测，限制类型及体积|
|checksum、variants|varchar、JSON／数组|校验和、各尺寸路径及大小|
|alt\_text、caption|localized text|公共图片提供可读替代文字|
|rights\_source、rights\_note|text|来源和使用权记录|
|processing\_status、uploaded\_by|enum、uuid FK|pending、ready、failed；上传人|
|vehicle\_media\.id、media\_id|uuid、uuid FK|图片关联记录|
|model\_id、trim\_id、unit\_id|可空 uuid FK|三者恰有一个有值；服务端验证|
|role、sort\_order|enum、integer|cover、gallery、inspection；同目标封面规则明确|

页面／新闻的媒体引用使用 Payload 关系字段；不得把含密钥的签名链接当作永久 public\_url 保存。公开文件可由域名与 storage\_key 生成 URL，方便以后更换域名或存储。

### 8\.5 客户咨询、咨询项和跟进

|表／字段|建议类型|规则|
|---|---|---|
|inquiries\.id、inquiry\_no|uuid、varchar|主键和唯一咨询编号|
|kind|enum|vehicle 或 general；车辆咨询必须有关联咨询项|
|customer\_name、company\_name|varchar|姓名必填，公司可选|
|email、phone\_e164、whatsapp|varchar|至少一个有效联系方式；电话保存国家区号|
|country\_code、preferred\_language|char\(2\)、varchar|国家必填建议；语言从页面带入并校验|
|message、destination\_port|text、varchar|需求必填；目的港可选|
|status、assigned\_to|enum、uuid FK|new、assigned、contacted、quoted、won、lost、spam、closed|
|source\_path、referrer、utm|varchar、varchar、JSON|来源字段设长度限制；不接受任意内部 URL|
|notice\_version、notice\_ack\_at|varchar、timestamptz|记录提交时展示的隐私说明版本及确认时间|
|marketing\_opt\_in|boolean|可选，独立默认关闭，不与咨询必填捆绑|
|idempotency\_key|uuid／varchar|唯一；相同提交重试返回原结果|
|inquiries\.created\_at、closed\_at|timestamptz|提交及关闭时间|
|inquiry\_items\.id、inquiry\_id|uuid、uuid FK|一次咨询可包含多个目标车辆|
|model\_id、trim\_id、unit\_id|可空 uuid FK|至少一个目标；如多项同时有值须属于同一车辆链路|
|requested\_quantity、budget\_amount、currency|integer、numeric、char\(3\)|数量正整数；预算及币种可选|
|interest\_snapshot|JSON|保存提交时目标名称和版本，限制内容大小|
|inquiry\_followups\.id、inquiry\_id、actor\_id|uuid、uuid FK|跟进记录及操作人|
|channel、notes、next\_followup\_at、outcome|enum、text、timestamptz、varchar|邮件／电话等；内部可见|

general 联系请求可直接使用 inquiries\.kind=general，不必再建一套重复联系数据库；vehicle 类型必须有咨询项。客户表在确需长期 CRM 去重时再拆分，首版咨询直接保存联系人快照，避免共享邮箱误合并不同客户。

### 8\.6 新闻、评价和页面

|表／字段组|建议类型与规则|
|---|---|
|news\_categories|id、唯一 code／slug、多语言名称、排序|
|news\_posts|id、唯一 slug、title／summary／body 多语言、cover\_media\_id、author\_id、publication\_status、published\_at|
|新闻分类关系|post\_id 与 category\_id 组合唯一；可由 Payload hasMany 关系生成|
|testimonials|id、display\_name、country\_code、评价正文、多语言回复、reply\_by、reply\_at、媒体、排序、发布状态|
|评价展示授权|consent\_evidence\_media\_id 私有、allowed\_display\_scope、授权日期；不公开手机号与凭证|
|pages|id、page\_key、slug、多语言 title／body／blocks、发布状态、SEO 信息|
|site\_settings|公司展示名、联系邮箱、电话、WhatsApp、社交链接、默认语言、SEO 默认值|
|navigation|header／footer 导航项：多语言 label、内部页面关系或受控 URL、排序、父项|
|redirects|locale、source\_path、target\_path、status\_code、enabled；旧路径＋语言唯一，防循环|

车型、配置、新闻和页面共用 SEO 字段组：meta\_title、meta\_description、og\_image\_id、canonical\_override（受限使用）、indexing。不要允许运营任意注入脚本；富文本和链接必须清理和校验。

### 8\.7 日志、通知与预热记录

|表／字段组|用途与约束|
|---|---|
|audit\_logs|actor\_id、action、entity\_type／id、敏感字段脱敏后的变更摘要、request\_id、created\_at；普通运营不得修改|
|notification\_outbox|event\_key 唯一、inquiry\_id、channel、recipient\_ref、template、status、attempts、next\_attempt\_at、last\_error\_code、provider\_message\_id|
|任务状态|pending、processing、provider\_accepted、failed；只有渠道有可靠回执时才标 delivered|
|warmup\_runs|release\_id、资源清单摘要、目标探针、开始结束、状态、汇总成本／数量|
|warmup\_results|run\_id、URL、观测时间、节点、响应码、缓存状态、TTFB、耗时、字节数；大规模可转日志平台|

咨询与通知 outbox 尽量在同一数据库事务落地。任务使用租约／锁、重试退避和最大次数，进程中断后可恢复。也可采用 Payload Jobs 承载执行；选一种明确的任务模型，不能让两套机制同时重复发送。外部发信超时后的重复风险需记录并处理，不能宣称严格“只发送一次”。

### 8\.8 数据约束、索引与迁移

必须实现：stock\_no、非空 VIN、业务编码、咨询幂等键唯一；金额和数量范围校验；必需关联存在；媒体目标三选一；车型／配置／库存链路一致；发布前图片和英文必需内容完整。角色、库存状态和内部价格禁止由匿名表单写入。

建议索引：vehicle\_units\(publication\_status, availability, trim\_id\)；vehicle\_trims\(model\_id, model\_year\)；inquiries\(assigned\_to, status, created\_at\)；inquiry\_followups\(inquiry\_id, created\_at\)；news\_posts\(publication\_status, published\_at\)；各关系外键。结合实际查询计划调整，避免给每列盲目建索引。

开发环境可使用适配器的自动同步；生产使用经过审阅和演练的版本迁移。先备份、验证旧应用兼容性，再执行迁移和切换；破坏性字段删除分阶段实施。回退应用镜像不等于数据库能自动回退。[Payload 迁移文档](https://payloadcms.com/docs/database/migrations)

## 9\. 表单、接口和权限

### 9\.1 客户表单

|表单|必填／系统带入|可选|
|---|---|---|
|车辆咨询|姓名、国家、至少一种联系方式、需求、目标车辆、说明确认；系统记录语言、来源、幂等键|公司、数量、目的港、预算、营销订阅|
|通用联系|姓名、至少一种联系方式、主题、留言；kind=general|国家、公司|

接口只接受白名单字段，检查长度、格式、目标车辆和业务状态。客户端不得提交 assigned\_to、role、cost\_amount、status 等内部字段。防重复按钮只能改善交互，真正防重复依靠后端幂等键。失败时保留输入，明确显示能否重试。

### 9\.2 接口约定

|接口类型／示例|约定|
|---|---|
|GET /api/public/vehicles|白名单筛选、分页上限、只返回已发布和允许公开字段|
|GET /api/public/availability|传库存 ID，限制数量；返回当前可售状态及更新时间|
|POST /api/public/inquiries|服务端校验、防滥用检查、幂等入库；新建返回 201|
|Payload 管理接口|登录及角色规则；公开 REST／GraphQL 权限也要同步限制|
|未来支付回调|验签、事件去重、金额币种校验、事务更新，禁止共享缓存|

统一错误结构含 code、用户可读 message、request\_id，字段错误不泄露数据库内容。输入错误 400／422、越权 403、冲突 409、限流 429，内部错误 500；GET 和写入接口均设超时及容量限制。

### 9\.3 角色矩阵

|操作|超级管理员|内容编辑|销售|只读人员|
|---|---|---|---|---|
|创建管理员、调整角色|允许|禁止|禁止|禁止|
|编辑车辆文案、新闻和评价|允许|允许|按授权|只读|
|修改售价和库存状态|允许|默认禁止|按授权|禁止|
|查看客户联系方式与跟进|允许|默认禁止|分配给本人／团队|按授权脱敏|
|查看采购成本和供应商|允许|禁止|单独授权|禁止|
|导出客户、批量删除、全局设置|允许并记录|默认禁止|单独授权|禁止|

初始超级管理员通过受控部署步骤创建，关闭匿名管理员注册；保护角色字段并避免删除最后一个超级管理员。权限同时作用于后台、直接 API 和服务端数据调用。Payload Local API 的调用显式设置访问控制选项，并按当前登录用户检查权限，避免依赖版本默认值。[Payload Local API](https://payloadcms.com/docs/local-api/overview)

## 10\. 搜索、多语言与手机体验

英文作为建议默认语言，中文用于需要中文内容的访客；国家尚未确定，法语及阿拉伯语不直接列为首版承诺。界面文本与 CMS 内容翻译分别维护，未完成翻译的页面不要伪装成完整语言版本。语言代码、URL 和索引策略保持一致。

车辆和新闻正文由服务端输出；配置独立标题、描述、canonical、sitemap、robots 和语言链接。每个语言版本使用自身 canonical，并互相声明对应 hreflang；提供通用语言与 x\-default 的选择逻辑。后台、预览、测试环境和私人内容设访问限制及适用的 noindex，robots 不能代替权限控制。[Google 多语言页面说明](https://developers.google.com/search/docs/specialty/international/localized-versions)

车辆筛选参数可能制造大量重复 URL；只让有价值的分类落地页参与索引，其他组合控制抓取和 canonical。已售车辆是否保留展示由运营确定，不能一律删除造成大量失效链接。使用适用且真实的结构化数据，不能承诺必然出现特殊搜索展示。

手机页面提供可点按的筛选器、清晰车辆参数、少步骤咨询和 WhatsApp 联系入口。车辆对比建议先允许最多 4 个配置，浏览器保存选择；未登录客户不需要为对比创建账号。字体优先系统字体或自托管，地图、客服、追踪脚本延迟加载。

## 11\. 部署、环境与安全

### 11\.1 环境隔离和流水线

本地开发 → 私有代码仓库 → CI 类型检查与关键业务检查 → 构建不可变镜像 → 测试环境验证 → 备份及迁移 → 生产切换 → 健康检查和区域性能验证 → 保留上个镜像回退。

开发、staging 和生产分别使用数据库、桶、密钥及邮箱测试设置。4／8 GB 单机不常驻一套完整测试系统与生产争抢资源；优先临时测试环境或开发电脑。构建依赖、包管理器及镜像固定版本，更新走同一流水线。

### 11\.2 密钥与网络

服务端密钥包括 DATABASE\_URL、PAYLOAD\_SECRET、R2 写权限、发信凭据、Turnstile 密钥、缓存清理令牌和备份密钥。前台只暴露必要的公开站点配置；敏感值不能放进 NEXT\_PUBLIC\_ 变量、仓库、文档截图或日志。分别授予环境级最小权限，记录轮换与恢复方式。

公网只保留必要的 HTTPS 及受控管理入口。启用源站访问限制时维护 Cloudflare IP 范围或采用合适的受控通道；原始访问 IP 仅信任来自代理的相应头，不能信任任意客户端伪造值。网站接入 Cloudflare 不会自动隐藏曾经公开的源站 IP。

### 11\.3 应用与表单保护

对登录、咨询、文件上传和高成本查询分别限制频率；正确处理共享移动网络，避免单一 IP 阈值误伤过多用户。文件同时验证扩展名、MIME 和内容；限制上传大小，禁止可执行文件。Cookie 使用合适的 Secure、HttpOnly 和 SameSite；写操作校验来源并采用框架推荐的 CSRF 防护。

可接入 Turnstile 减少垃圾提交；必须在服务端调用 Siteverify，不能只显示前端组件。验证失败和依赖超时提供可恢复提示；客户真实咨询不应无记录地丢失。[Turnstile 服务端验证](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

对管理后台可叠加 Cloudflare Access 或等效多因素访问保护，费用和套餐能力单列；保留受控应急入口，并测试登录恢复、密码重置和管理员离职撤权。内容安全策略先报告观察，再逐步实施，避免误封页面必须资源。

## 12\. 性能验收与监控

所有目标均为上线验收建议，尚无实际网站测量，不能写成已达成的 SLA。国家确定前以候选西非、东非、南部非洲区域准备测试，最终按客户来源加权；中国大陆后台单独测，不混成一个平均分。

|指标|初始目标|验证方法|
|---|---|---|
|LCP、INP、CLS|移动端 p75：≤2\.5 s、≤200 ms、≤0\.1|有足够样本后按国家／设备查看真实用户数据|
|热缓存静态素材 TTFB|目标国家测试 p95 ≤500 ms|相同资源、地区、网络条件，连续多轮|
|冷缓存素材|记录 p50／p95 和文件大小，制定改善阈值|使用新版本测试对象，不清空全站生产缓存|
|动态页面和查询|初始 p95 TTFB ≤1\.2 s|区分 CDN、应用耗时、数据库耗时|
|咨询提交|初始 p95 ≤2 s，已持久化后响应|不等待邮件送达，纳入防滥用依赖耗时|
|公开静态素材命中|稳定流量后，热门资源命中率争取 ≥90%|分资源类型及地区统计，不用全站平均掩盖问题|
|正确性|无跨语言串页、私有信息泄露和重复入库|权限、缓存和幂等检查|
|容量余量|无 OOM，保留约 20% 可用内存|压测和运行峰值，结合 CPU／IO 判断|

Core Web Vitals 的良好阈值及 p75 统计来自 Google；其他响应目标属于本项目的初始设计值，需结合实际移动网络修订。[Web Vitals](https://web.dev/articles/vitals)

首次区域测试至少包含首页、车辆列表、车辆详情、新闻和咨询。固定手机型号／模拟档位、网络条件和缓存状态，每地区多次测量，观察高峰与非高峰；不只比较 Lighthouse 分数或服务器 ping。区分首次访问、重复访问、边缘未命中和浏览器本地缓存。

监控覆盖：公网可用性、证书、域名到期、5xx、咨询成功率、通知积压、预热失败、数据库连接和慢查询、磁盘、内存、备份结果及外部依赖。报警发往独立于本站的渠道；日志关联 request\_id，脱敏联系方式，不记录密码和令牌。设 R2、探针及各付费产品费用提醒。

## 13\. 备份、恢复与数据保留

首版建议数据库每日完整加密备份，至少保留 7 份日备份、4 份周备份和 3 份月备份；上线前执行一次隔离恢复，以后定期演练。备份必须离开原 VPS，并至少有一份不依赖同一管理员凭据。服务器快照、RAID\-10 和 R2 的耐久性都不能代替可恢复的独立备份。

建议首版恢复点目标 RPO≤24 小时、恢复时间目标 RTO≤4 小时；这些是待演练验证的目标。咨询量或在线付款增加后，评估 PostgreSQL WAL 连续归档／PITR，降低数据丢失窗口。数据库、媒体对象清单、环境版本、基础设施配置和必要密钥恢复材料均纳入恢复计划。

媒体不依赖 R2 的未核实版本功能。保留原图或独立副本，记录对象清单及校验和；延迟清理和删除审批规则避免误删。恢复步骤为：新建受支持环境 → 安装固定镜像 → 恢复数据库 → 核对媒体与密钥 → 验证权限和咨询 → 切换源站 → 检查页面及缓存。

咨询、跟进、IP／反滥用信息、日志和授权凭证分别定义保留期限；无需长期保存的追踪信息到期删除或匿名化。隐私说明应覆盖处理目的、所用服务、联系渠道及权利处理流程；具体国家的数据要求待目标市场确定后另行核实，不在技术文档中预设法律结论。

## 14\. 后续在线对话、报价、订单和付款

|阶段|增加的数据与能力|技术重点|
|---|---|---|
|在线对话|conversations、messages、客服分配、附件|第三方或自建单独评估；延迟加载，控制脚本影响|
|报价|quotes、quote\_items、有效期、币种、口径|固化车辆名称、参数、价格、运费和条件快照|
|订单|orders、order\_items、订单事件|联系人／交付快照，状态机，关联咨询与报价|
|库存预留|reservations、有效期、释放原因|事务、唯一活动预留、条件更新和到期任务|
|支付与退款|payments、payment\_events、refunds|托管支付页、回调验签、事件唯一、重放防护及对账|
|交付与售后|shipments、documents、after\_sales|单据权限、物流事件、人工核验和审计|

不在网站数据库存完整银行卡信息。是否接入某支付渠道，先确认公司主体、目标国家、结算币种、产品类别及渠道支持，再选 SDK。前台支付成功页面不能作为到账依据；服务端验证支付事件并对账。订单、支付和库存分别有状态，不能用一个 paid 字段覆盖全部业务。

交易前重新验证库存和最终金额；运费、目的港、贸易条件、税费责任及报价有效期在报价／订单中明确保存。数据库设计预留稳定 ID 和关联即可，不必为了可能的需求现在上线空交易系统。

## 15\. 成本与采购边界

|成本项|首版预算口径|备注|
|---|---|---|
|搬瓦工推荐 B|USD 879\.99／年，按用户截图|不含未确认税费、优惠与续费变化|
|搬瓦工备选 A|USD 549\.99／年，按用户截图|比 B 少 USD 330／年|
|NameSilo 域名|以 yolo\-motor\.com 账户续费报价为准|不以首年促销价推断续费价|
|Cloudflare 网站套餐|按所需规则、防护和分析能力选购|提升套餐本身不保证非洲路由一定改善|
|R2|存储量＋写／读操作；按 Standard 计费|详见下方生效日期；费用提醒必配|
|区域预热|探针或区域测试机＋请求与维护费用|目标国家和频率未定，暂不能可靠报价|
|Enterprise Prefetch|销售合同报价|不纳入首版已承诺预算|
|邮箱与通知|用户席位／邮件渠道费用|Exchange 类型和人数待定|
|CI、监控、备份|按实际服务与存储量|可以先采用基础档，保留账单上限提醒|
|维护|安全更新、故障响应、恢复演练、交接|指定负责人和可用服务时段|

R2 官方已公告 Standard 存储价格由 USD 0\.015／GB\-month 调整至 USD 0\.0185／GB\-month：2027 年 1 月 1 日起的新订阅按新价，之前的按量订阅保留旧价至 2027 年 3 月 15 日。当前公告的写操作为 USD 4\.50／百万次、读操作 USD 0\.36／百万次，Standard 有相应免费额度；出口流量免费不代表所有存储、请求和附加服务免费。[R2 官方价格及生效条件](https://developers.cloudflare.com/r2/pricing/)

示例预算而非现有用量：若稳定存储 100 GB，按未来 USD 0\.0185 单价及 10 GB 免费存储计算，单纯存储约 USD 1\.67／月；还要加超额操作、其他服务和适用税费。大量图片尺寸、副本和备份会放大存储量，计费以账户账单及当时规则为准。

## 16\. 上线步骤和交付验收

1. 明确优先国家、初始内容量、管理员角色和性能预算；确定截图套餐的真实产品及候选机房。

2. 建立公司控制的域名、Cloudflare、服务器、代码仓库和邮箱账号，配置 MFA 与恢复材料。

3. 初始化兼容技术版本，建立逻辑模型、权限矩阵、数据库迁移和测试数据。

4. 实现前台与管理表单、车辆对比、咨询入库、通知任务、多语言和 SEO。

5. 接入 R2，生成图片变体，配置 media 域名、缓存头和公开／私有隔离。

6. 部署测试环境，验证越权访问、垃圾提交、重试幂等、发布更新和资料导入。

7. 配置生产证书、DNS、备份与监控，导入真实内容，执行隔离恢复演练。

8. 从目标国家完成冷／热缓存和手机测试，按结果决定机房、预热范围及付费产品。

9. 上线后核对咨询、搜索抓取、账单及性能；保留回退镜像并持续观察真实用户数据。

开发交付至少包含：完整源码、依赖锁定文件、versions\.md、Payload Collections／Globals、审核后的迁移、环境变量模板（无密钥）、部署和回退说明、恢复手册、DNS 记录清单、缓存规则导出、媒体处理规范、权限矩阵、接口说明、测试报告和管理员操作手册。

验收不只看页面截图：需证明新建管理员符合角色限制、车辆从草稿到公开可完整发布、已售状态一致、咨询能入库及重试、通知故障不丢记录、双语无串页、私有文件无法匿名读取、备份可恢复，并提供目标地区的访问速度证据。

## 17\. 仍需补充的项目与建议默认值

|缺少信息|为什么需要|当前采用的处理|
|---|---|---|
|第一阶段 2–5 个非洲国家和主要城市|决定测速、机房、语言、预热和支付方向|待定；不假设整个非洲线路相同|
|访问量、峰值、库存车数、图片总量|估算容量、流量、查询和成本|8 GB 为有余量建议，不能替代压测|
|服务器套餐链接／产品名|确认截图参数、机房权限、迁移与续费|截图 A／B 比较；购买前核实|
|公开售价还是仅询价、常用币种和贸易口径|决定前台、表单和报价字段|数据结构支持两种，运营策略待定|
|销售／编辑人数、权限边界、分配规则|决定后台权限和咨询处理|先采用四角色，销售按分配查看|
|企业邮箱部署类型、席位及发信身份|决定 DNS、认证、通知和预算|Exchange 作为候选，暂不填租户 DNS 值|
|WhatsApp／电话、咨询通知接收人|咨询落地和人工跟进|等待正式渠道；开发阶段使用测试接收人|
|首批车型参数、图片来源与翻译责任人|数据导入、图片优化和双语上线|建导入模板，先小批量校验后扩量|
|现有 DNS、证书、Cloudflare 套餐与账号权限|防止覆盖邮箱记录，确认规则能力|文档为建议配置；尚未登录核对现网|
|月度技术预算和运维负责人|决定预热、企业能力和故障响应|基础方案先行，收费增强单列|
|将来收款主体、国家和结算币种|决定可用支付渠道|第二阶段核实，不承诺渠道开户|
|隐私、日志保留和评价展示授权|决定数据保留与删除实现|先设计最小收集、私有凭证及可删除流程|

目前最影响“非洲更快”这一目标的缺项是优先国家与运营商信息。该信息确定后，先做可重复的地区测速，再决定是否需要区域预热、不同机房或企业加速能力。其余建议默认值可以让开发准备工作继续推进。

## 18\. 资料核对与变更记录

本文中的产品能力在对应首次出现处附官方链接，核对日期为 2026 年 12 月 14 日。截图报价来自用户提供图片，不宣称已从当前订单确认。性能阈值、资源预算、数据结构、保留策略和执行步骤为本项目建议，应经过实施验证。

|版本|日期|内容|
|---|---|---|
|v1\.0|2026\-12\-14|建立非洲访问速度优先的技术基线，纳入两款 VPS 比较、yolo\-motor\.com、NameSilo／Cloudflare 分工、数据库字典和待确认事项|

