import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Lock, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API = `${import.meta.env.VITE_API_BASE_URL}/api/products`;

const emptyForm = { name: '', description: '', price: '', image: '', stock: '', category: 'Kit', features: '' };

const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const inputClass =
    'w-full rounded-[var(--radius-ui)] border border-line bg-page px-3 py-2 text-sm text-fg placeholder:text-subtle transition-colors hover:border-line-strong focus:border-line-strong focus:outline-none';

function Field({ label, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm text-fg">{label}</span>
            {children}
        </label>
    );
}

function AdminProducts() {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get(API);
            setProducts(res.data);
        } catch (err) {
            console.error('Fetch error', err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingId) {
                await axios.put(`${API}/${editingId}`, formData);
            } else {
                await axios.post(API, formData);
            }
            setEditingId(null);
            setFormData(emptyForm);
            fetchProducts();
        } catch {
            setError("Couldn't save the product. Check the fields and try again.");
        }
    };

    const handleEdit = (product) => {
        setError('');
        setEditingId(product.id);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            image: product.image,
            stock: product.stock,
            category: product.category,
            features: typeof product.features === 'object' ? JSON.stringify(product.features, null, 2) : product.features,
        });
    };

    const handleDelete = async (product) => {
        if (!window.confirm(`Delete ${product.name}? This can't be undone.`)) return;
        setError('');
        try {
            await axios.delete(`${API}/${product.id}`);
            if (editingId === product.id) handleCancel();
            fetchProducts();
        } catch {
            setError(`Couldn't delete ${product.name}.`);
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError('');
    };

    if (!user) {
        return (
            <main className="flex min-h-screen items-center justify-center px-5">
                <div className="flex max-w-sm flex-col items-center text-center">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-ui)] border border-line bg-surface text-muted">
                        <Lock size={20} strokeWidth={1.5} />
                    </span>
                    <h1 className="mt-6 text-lg font-medium text-fg">Sign in to manage products</h1>
                    <p className="mt-2 text-sm text-muted">The admin page is only available when you're signed in.</p>
                    <Link
                        to="/loginsignup"
                        className="mt-8 inline-flex h-10 items-center rounded-[var(--radius-ui)] bg-invert px-5 text-sm font-medium text-on-invert transition-opacity hover:opacity-90"
                    >
                        Sign in
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen px-5 pt-24 pb-10 sm:px-8">
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-widest text-subtle">Admin</p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg">Products.</h1>
                    </div>
                    <span className="font-mono text-sm text-muted">
                        {products.length} {products.length === 1 ? 'product' : 'products'}
                    </span>
                </div>

                <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
                    {/* Form */}
                    <section className="rounded-[var(--radius-ui)] border border-line bg-surface p-6 lg:sticky lg:top-24">
                        <div className="flex items-center justify-between">
                            <h2 className="font-mono text-xs uppercase tracking-widest text-subtle">
                                {editingId ? 'Edit product' : 'Add product'}
                            </h2>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-fg"
                                >
                                    <X size={13} /> Cancel
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <Field label="Name">
                                <input name="name" value={formData.name} onChange={handleChange} className={inputClass} required />
                            </Field>
                            <Field label="Description">
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className={`${inputClass} resize-y`}
                                    required
                                    rows="3"
                                />
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Price (₹)">
                                    <input name="price" type="number" value={formData.price} onChange={handleChange} className={`${inputClass} font-mono`} required />
                                </Field>
                                <Field label="Stock">
                                    <input name="stock" type="number" value={formData.stock} onChange={handleChange} className={`${inputClass} font-mono`} />
                                </Field>
                            </div>
                            <Field label="Image URL">
                                <input name="image" value={formData.image} onChange={handleChange} className={`${inputClass} font-mono`} placeholder="/assets/wavex-one.jpg" />
                            </Field>

                            {error && (
                                <p role="alert" className="rounded-[var(--radius-ui)] border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] bg-invert text-sm font-medium text-on-invert transition-opacity hover:opacity-90"
                            >
                                {editingId ? <Save size={15} /> : <Plus size={15} />}
                                {editingId ? 'Save changes' : 'Add product'}
                            </button>
                        </form>
                    </section>

                    {/* List */}
                    <section className="lg:col-span-2">
                        {products.length === 0 ? (
                            <div className="rounded-[var(--radius-ui)] border border-line bg-surface px-6 py-16 text-center text-sm text-muted">
                                No products yet. Add one with the form.
                            </div>
                        ) : (
                            <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-ui)] border border-line bg-surface">
                                {products.map(product => (
                                    <li
                                        key={product.id}
                                        className={`relative flex items-center gap-4 p-4 transition-colors ${editingId === product.id ? 'bg-raised' : ''}`}
                                    >
                                        {editingId === product.id && <span className="absolute inset-y-0 left-0 w-0.5 bg-accent" aria-hidden />}
                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-ui)] border border-line bg-raised">
                                            {product.image && <img src={product.image} alt={product.name} className="h-full w-full object-cover" />}
                                        </div>
                                        <div className="min-w-0 flex-grow">
                                            <h3 className="font-medium text-fg">{product.name}</h3>
                                            <p className="mt-0.5 line-clamp-1 text-sm text-muted">{product.description}</p>
                                            <div className="mt-1.5 flex gap-4 font-mono text-xs">
                                                <span className="text-fg">{formatPrice(product.price)}</span>
                                                <span className="text-subtle">stock {product.stock ?? 0}</span>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 gap-1">
                                            <button
                                                onClick={() => handleEdit(product)}
                                                aria-label={`Edit ${product.name}`}
                                                title="Edit"
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-ui)] text-muted transition-colors hover:bg-raised hover:text-fg"
                                            >
                                                <Pencil size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product)}
                                                aria-label={`Delete ${product.name}`}
                                                title="Delete"
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-ui)] text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}

export default AdminProducts;
