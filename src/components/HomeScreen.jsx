import { useMemo, useState } from 'react'
import { plain } from '../colors.js'
import { insightOf, summarize } from '../insights.js'
import { dbErrorMessage, deleteItem, getCategory, useItems } from '../items.js'
import { addInspiration, deleteInspiration, setInspirationItems, useInspirations } from '../inspirations.js'
import { useLooks } from '../looks.js'
import { seasonOf } from '../outfit.js'
import { useOnline } from '../useOnline.js'
import { useToast } from '../useToast.js'
import { useToday } from '../useToday.js'
import { addWishes, useWishlist } from '../wishlist.js'
import AddItemSheet from './AddItemSheet.jsx'
import ClosetArt from './ClosetArt.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import DayLogSheet from './DayLogSheet.jsx'
import { Footer, Marquee, SectionHead, TapeMeasure } from './Decor.jsx'
import Diary from './Diary.jsx'
import { Collections, SearchBox } from './FilterBar.jsx'
import Hero from './Hero.jsx'
import Inspiration from './Inspiration.jsx'
import InspirationSheet from './InspirationSheet.jsx'
import { AlertIcon, PlusIcon } from './Icons.jsx'
import ItemGrid, { GridSkeleton } from './ItemGrid.jsx'
import ItemSheet from './ItemSheet.jsx'
import Lookbook from './Lookbook.jsx'
import Moodboard from './Moodboard.jsx'
import OutfitBuilder from './OutfitBuilder.jsx'
import SwatchBook from './SwatchBook.jsx'
import Toast from './Toast.jsx'
import TopBar from './TopBar.jsx'
import Wishlist from './Wishlist.jsx'

// "Áo sơ-mi Trắng" -> ["ao", "so", "mi", "trang"]
function words(text) {
  return plain(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

// Màn hình chính sau khi đăng nhập
function HomeScreen({ user }) {
  const uid = user.uid
  const { items, error } = useItems(uid)
  const { looks, error: looksError } = useLooks(uid)
  const { inspirations, error: inspirationsError } = useInspirations(uid)
  const { wishlist, error: wishlistError } = useWishlist(uid)
  const [filter, setFilter] = useState('all') // loại đang lọc
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false) // đang mở khung "Thêm món đồ"
  const [openId, setOpenId] = useState(null) // món đang xem chi tiết
  const [toDelete, setToDelete] = useState(null) // món đang hỏi xóa
  const [builder, setBuilder] = useState(null) // khung "Tự phối đồ": null = đóng, { key, ids, reference? } = đang mở
  const [inspirationId, setInspirationId] = useState(null) // ảnh mẫu đang xem
  const [logging, setLogging] = useState(null) // khung sửa nhật ký: null = đóng, { key, day } = đang mở
  const [toast, showToast] = useToast()
  const online = useOnline()
  // Sang ngày mới (web để mở qua đêm) thì vẽ lại cả màn hình, để mọi chữ "hôm nay" đúng ngày
  useToday()

  const summary = useMemo(() => (items ? summarize(items) : null), [items])
  const insight = summary ? insightOf(summary) : null
  const season = seasonOf()

  // Số thứ tự cố định của từng món: món thêm sớm nhất là No. 01
  const numbers = useMemo(
    () => new Map((items ?? []).map((item, i) => [item.id, items.length - i])),
    [items],
  )

  // Món đang mở lấy thẳng từ danh sách, nên sửa xong khung chi tiết đổi theo ngay.
  // Món bị xóa (kể cả từ thiết bị khác) thì khung tự đóng.
  const openItem = items?.find((item) => item.id === openId) ?? null

  // Ảnh mẫu đang mở: bị xóa (hoặc lưu không được) thì khung tự đóng
  const openInspiration = inspirations?.find((inspiration) => inspiration.id === inspirationId) ?? null

  // Loại đang lọc không còn món nào (ví dụ vừa xóa hết) thì quay về "Tất cả"
  const activeFilter = summary?.byCategory[filter] ? filter : 'all'

  const visible = useMemo(() => {
    if (!items) return []
    const query = words(search)
    return items.filter((item) => {
      if (activeFilter !== 'all' && item.category !== activeFilter) return false
      // Tìm không cần dấu, theo đầu từ: "ao trang" ra "Áo sơ mi trắng"
      // (nhưng không ra "Giày thể thao trắng")
      const text = words(`${item.name} ${item.color} ${getCategory(item.category).label}`)
      return query.every((q) => text.some((w) => w.startsWith(q)))
    })
  }, [items, activeFilter, search])

  function confirmDelete() {
    const item = toDelete
    setToDelete(null)
    showToast(`Đã xóa “${item.name}”`)
    deleteItem(uid, item.id).catch((err) => {
      console.error(err)
      showToast(dbErrorMessage(err), 'error')
    })
  }

  // Từ khung chi tiết bấm "Xóa": đóng khung chi tiết, mở hộp hỏi lại
  function askDelete(item) {
    setOpenId(null)
    setToDelete(item)
  }

  // Mở khung "Tự phối đồ" (mỗi lần mở là một bộ mới, có thể chọn sẵn vài món)
  function openBuilder(ids = []) {
    setBuilder({ key: `builder-${Date.now()}`, ids })
  }

  // Từ khung chi tiết bấm "Phối đồ với món này"
  function styleWith(item) {
    setOpenId(null)
    openBuilder([item.id])
  }

  // Vừa chọn xong ảnh mẫu: lưu lại và mở luôn khung xem ảnh đó
  function addPhoto(photo) {
    const { id, done } = addInspiration(uid, photo)
    setInspirationId(id)
    showToast('Đã lưu ảnh mẫu')
    done.catch((err) => {
      console.error(err)
      showToast(dbErrorMessage(err), 'error')
    })
  }

  // "Phối theo ảnh này": mở Tự phối với ảnh mẫu bên cạnh, chọn sẵn bộ đã phối lần trước (nếu có)
  function matchInspiration(inspiration) {
    setInspirationId(null)
    setBuilder({
      key: `builder-${Date.now()}`,
      ids: Array.isArray(inspiration.itemIds) ? inspiration.itemIds : [],
      reference: { id: inspiration.id, photo: inspiration.photo },
    })
  }

  // Lưu bộ phối theo ảnh rồi mở lại khung ảnh mẫu để xem kết quả
  function saveReference(id, ids) {
    setInspirationId(id)
    setInspirationItems(uid, id, ids).catch((err) => {
      console.error(err)
      showToast(dbErrorMessage(err), 'error')
    })
  }

  function removeInspiration(inspiration) {
    setInspirationId(null)
    showToast('Đã xóa ảnh mẫu')
    deleteInspiration(uid, inspiration.id).catch((err) => {
      console.error(err)
      showToast(dbErrorMessage(err), 'error')
    })
  }

  // Thẻ công thức bấm "Thêm vào cần mua": thêm các món còn thiếu vào danh sách cần mua
  function addToWishlist(wants, reason) {
    showToast(
      wants.length === 1 ? `Đã thêm “${wants[0].name}” vào danh sách cần mua` : `Đã thêm ${wants.length} món vào danh sách cần mua`,
    )
    addWishes(uid, wants, reason).catch((err) => {
      console.error(err)
      showToast(dbErrorMessage(err), 'error')
    })
  }

  function resetFilters() {
    setFilter('all')
    setSearch('')
  }

  const openAdd = () => setAdding(true)

  // Chữ chạy trên cùng: mùa và vài con số của tủ đồ
  const marquee = [
    season.label,
    summary ? `${summary.total} món trong tủ` : 'Tủ đồ của bạn',
    summary?.colors.length ? `${summary.colors.length} màu sắc` : 'Bảng màu của riêng bạn',
    'Gợi ý phối đồ mỗi ngày',
    'Chỉ bạn xem được tủ đồ của mình',
  ]

  let content
  if (error) {
    content = (
      <div className="notice" role="alert">
        <AlertIcon />
        <p>{dbErrorMessage(error)}</p>
      </div>
    )
  } else if (items === null) {
    content = <GridSkeleton />
  } else if (items.length === 0) {
    content = <EmptyCloset onAdd={openAdd} />
  } else {
    content = (
      <>
        <Collections
          counts={summary.byCategory}
          total={summary.total}
          filter={activeFilter}
          onFilter={setFilter}
        />
        {visible.length > 0 ? (
          <ItemGrid items={visible} numbers={numbers} onOpen={(item) => setOpenId(item.id)} />
        ) : (
          <div className="no-results">
            <p>
              Không có món nào khớp “{search.trim()}”
              {activeFilter !== 'all' && ` trong mục ${getCategory(activeFilter).label}`}.
            </p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
              Xem tất cả
            </button>
          </div>
        )}
      </>
    )
  }

  return (
    <div className="home">
      <Marquee texts={marquee} />
      <TopBar user={user} onAdd={openAdd} offline={!online} />

      <main>
        <Hero
          uid={uid}
          items={items}
          looks={looksError ? [] : looks}
          summary={summary}
          insight={insight}
          failed={Boolean(error)}
          onToast={showToast}
        />
        <TapeMeasure className="tape-divider" />

        <div className="page">
          <SwatchBook summary={summary} />
          <Lookbook
            uid={uid}
            items={items}
            looks={looks}
            error={looksError}
            onBuild={() => openBuilder()}
            onToast={showToast}
          />
          <Inspiration
            items={items}
            wishlist={wishlistError ? [] : wishlist}
            onTry={(ids) => openBuilder(ids)}
            onWish={addToWishlist}
          >
            <Moodboard
              items={items}
              inspirations={inspirations}
              error={inspirationsError}
              onAdd={addPhoto}
              onOpen={setInspirationId}
            />
          </Inspiration>
          <Wishlist uid={uid} items={items} wishlist={wishlist} error={wishlistError} onToast={showToast} />
          <Diary items={items} onEditDay={(day) => setLogging({ key: `daylog-${Date.now()}`, day })} />

          <section className="section" aria-labelledby="collection-title">
            <SectionHead
              title={<span id="collection-title">Bộ sưu tập</span>}
              aside={items?.length ? `Đang xem ${visible.length} / ${items.length} món` : null}
            >
              {items?.length > 0 && <SearchBox value={search} onChange={setSearch} />}
            </SectionHead>
            {content}
          </section>
        </div>
      </main>

      <Footer
        season={season.label}
        lines={[
          summary
            ? `Thành phần: ${summary.total} món, ${summary.colors.length} màu`
            : 'Thành phần: quần áo của bạn',
          'Bảo quản: chỉ bạn xem được',
        ]}
      />

      {items?.length > 0 && (
        <button type="button" className="fab" onClick={openAdd}>
          <PlusIcon />
          Thêm món
        </button>
      )}

      <AddItemSheet uid={uid} open={adding} onClose={() => setAdding(false)} />
      <ItemSheet
        key={openItem?.id ?? 'none'}
        uid={uid}
        item={openItem}
        number={openItem && numbers.get(openItem.id)}
        onClose={() => setOpenId(null)}
        onDelete={askDelete}
        onStyle={styleWith}
        onToast={showToast}
      />
      <OutfitBuilder
        key={builder?.key ?? 'builder-closed'}
        uid={uid}
        items={items}
        looks={looksError ? [] : looks}
        open={Boolean(builder)}
        initialIds={builder?.ids}
        reference={builder?.reference?.photo}
        onSaveReference={(ids) => saveReference(builder.reference.id, ids)}
        onClose={() => setBuilder(null)}
        onToast={showToast}
      />
      <InspirationSheet
        key={openInspiration?.id ?? 'inspiration-closed'}
        uid={uid}
        inspiration={openInspiration}
        items={items}
        looks={looksError ? [] : looks}
        onClose={() => setInspirationId(null)}
        onMatch={matchInspiration}
        onDelete={removeInspiration}
        onToast={showToast}
      />
      <DayLogSheet
        key={logging?.key ?? 'daylog-closed'}
        uid={uid}
        items={items}
        day={logging?.day}
        open={Boolean(logging)}
        onClose={() => setLogging(null)}
        onToast={showToast}
      />
      <ConfirmDialog item={toDelete} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />
      <Toast toast={toast} />
    </div>
  )
}

// Tủ đồ chưa có gì: thanh treo trống và nút thêm món đầu tiên
function EmptyCloset({ onAdd }) {
  return (
    <div className="empty pat pat-pinstripe">
      <ClosetArt variant="empty" className="empty-art" />
      <h3>Tủ đồ còn trống</h3>
      <p>Thêm món đầu tiên, chỉ cần tên, loại và màu. Ví dụ: Áo sơ mi trắng.</p>
      <button type="button" className="btn btn-primary" onClick={onAdd}>
        <PlusIcon size={18} />
        Thêm món đầu tiên
      </button>
    </div>
  )
}

export default HomeScreen
