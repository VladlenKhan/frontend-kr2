import { useMemo, useState } from 'react';

export default function Cart() {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  const total = useMemo(() => items.reduce((sum, s) => sum + Number(s.price || 0), 0), [items]);

  const removeAt = (idx) => {
    const next = items.filter((_, i) => i !== idx);
    setItems(next);
    localStorage.setItem('cart', JSON.stringify(next));
  };

  const clear = () => {
    setItems([]);
    localStorage.setItem('cart', '[]');
  };

  return (
    <div className="container">
      <div className="cart">
        <div className="cart__header">
          <h1>Корзина</h1>
          <button className="cart__clear" onClick={clear} disabled={items.length === 0}>Очистить</button>
        </div>

        {items.length === 0 ? (
          <p className="cart__empty">Пока пусто. Добавь пару из каталога.</p>
        ) : (
          <>
            <div className="cart__list">
              {items.map((s, idx) => (
                <div key={`${s.id}-${idx}`} className="cart-item">
                  <img src={s.image} alt={s.name} />
                  <div className="cart-item__info">
                    <div className="cart-item__name">{s.name}</div>
                    <div className="cart-item__desc">{s.description}</div>
                  </div>
                  <div className="cart-item__price">{s.price}₽</div>
                  <button className="cart-item__remove" onClick={() => removeAt(idx)}>Удалить</button>
                </div>
              ))}
            </div>

            <div className="cart__footer">
              <div className="cart__total">
                Итого: <b>{total}₽</b>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

