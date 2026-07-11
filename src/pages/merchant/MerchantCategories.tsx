import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { merchantService } from "../../services/merchant";
import type { Category } from "../../types";
import { uid } from "../../lib/utils";
import { num } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { DataTable, type Column } from "../../components/ui/DataTable";
import { Modal } from "../../components/ui/Modal";
import { Field } from "../../components/ui/Form";
import { useToast } from "../../components/ui/Toast";

export function MerchantCategories() {
  const { merchant, refreshMerchant } = useAuthStore();
  const toast = useToast();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [sort, setSort] = useState("0");
  const [open, setOpen] = useState(false);
  const [delTarget, setDelTarget] = useState<Category | null>(null);

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  const categories = merchant.categories;

  const openAdd = () => { setEditing(null); setName(""); setSort("0"); setOpen(true); };
  const openEdit = (c: Category) => { setEditing(c); setName(c.name); setSort(String(c.sort)); setOpen(true); };

  const onSave = async () => {
    if (!name.trim()) { toast.error("请输入分类名称"); return; }
    let next: Category[];
    if (editing) {
      next = categories.map((c) => (c.id === editing.id ? { ...c, name: name.trim(), sort: Number(sort) || 0 } : c));
    } else {
      next = [...categories, { id: uid("cat_"), name: name.trim(), sort: Number(sort) || 0 }];
    }
    await merchantService.setCategories(merchant.id, next);
    refreshMerchant();
    toast.success(editing ? "分类已更新" : "分类已新增");
    setOpen(false);
  };

  const onConfirmDelete = async () => {
    if (!delTarget) return;
    const next = categories.filter((c) => c.id !== delTarget.id);
    await merchantService.setCategories(merchant.id, next);
    refreshMerchant();
    toast.success("分类已删除");
    setDelTarget(null);
  };

  const columns: Column<Category>[] = [
    { key: "name", title: "分类名称", render: (c) => <span className="font-medium text-ink-800">{c.name}</span> },
    { key: "sort", title: "排序", align: "right", render: (c) => <span className="font-mono text-ink-700 tabular">{num(c.sort)}</span> },
    { key: "id", title: "分类 ID", render: (c) => <code className="text-xs text-ink-400 font-mono">{c.id}</code> },
    { key: "actions", title: "操作", align: "right", render: (c) => (
      <div className="flex items-center justify-end gap-1">
        <button className="btn-ghost btn-sm" onClick={() => openEdit(c)}><Pencil size={13} /> 编辑</button>
        <button className="btn-ghost btn-sm text-danger hover:bg-danger/5" onClick={() => setDelTarget(c)}><Trash2 size={13} /> 删除</button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="商品分类"
        subtitle="维护店铺商品分类,便于买家浏览筛选"
        actions={<button className="btn-primary" onClick={openAdd}><Plus size={16} /> 新增分类</button>}
      />

      <DataTable columns={columns} rows={categories} empty="暂无分类,点击右上角新增" />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "编辑分类" : "新增分类"}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>取消</button>
            <button className="btn-primary" onClick={onSave}>保存</button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="分类名称" required>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="如:热销" />
          </Field>
          <Field label="排序" hint="数字越小越靠前">
            <input type="number" className="input" value={sort} onChange={(e) => setSort(e.target.value)} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!delTarget}
        onClose={() => setDelTarget(null)}
        title="删除分类"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setDelTarget(null)}>取消</button>
            <button className="btn-danger" onClick={onConfirmDelete}>确认删除</button>
          </>
        }
      >
        <p className="text-sm text-ink-600">确定要删除分类「<span className="font-medium text-ink-900">{delTarget?.name}</span>」吗?该分类下商品需重新归类。</p>
      </Modal>
    </div>
  );
}
