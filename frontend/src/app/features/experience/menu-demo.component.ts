import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core';

const CATEGORIES = ['Entradas', 'Fondos', 'Dulces', 'Bebidas'] as const;
type Category = (typeof CATEGORIES)[number];
interface Dish { name: string; detail: string; price: number; category: Category }
interface Order { id: number; table: number; text: string; status: 0 | 1 | 2 }

const DISHES: Dish[] = [
  { name: 'Empanada de pino', detail: 'Horno, masa casera', price: 2800, category: 'Entradas' },
  { name: 'Sopaipillas con pebre', detail: 'Tres unidades', price: 2500, category: 'Entradas' },
  { name: 'Crudo valdiviano', detail: 'En pan tostado', price: 6500, category: 'Entradas' },
  { name: 'Cazuela de vacuno', detail: 'Con choclo y zapallo', price: 7900, category: 'Fondos' },
  { name: 'Salmón a la plancha', detail: 'Con papas doradas', price: 9800, category: 'Fondos' },
  { name: 'Tallarines con pesto', detail: 'Opción vegetariana', price: 6900, category: 'Fondos' },
  { name: 'Kuchen de frambuesa', detail: 'Porción', price: 3500, category: 'Dulces' },
  { name: 'Leche asada', detail: 'Receta de la casa', price: 2900, category: 'Dulces' },
  { name: 'Jugo natural', detail: 'Frambuesa o chirimoya', price: 2900, category: 'Bebidas' },
  { name: 'Café', detail: 'Recién molido', price: 2000, category: 'Bebidas' }
];
const MY_TABLE = 4;

/** Playable demo of the QR menu: a customer's phone and the restaurant's panel sharing state. */
@Component({
  selector: 'app-menu-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="menu">
      <h2>Haz un pedido</h2>
      <p>Eres la mesa 4. Pide desde el teléfono y míralo llegar al panel del local. Luego marca un plato como agotado y cambia al instante en la carta.</p>
      <div class="demo">
        <div class="tel"><div class="scr">
          <header><h3>Carta</h3><span>Mesa 4</span></header>
          <div class="cats">
            @for (name of categories; track name) {
              <button type="button" [attr.aria-pressed]="name === category()" (click)="category.set(name)">{{ name }}</button>
            }
          </div>
          <div class="dish">
            @for (dish of visibleDishes(); track dish.name) {
              @let soldOut = isSoldOut(dish);
              @let quantity = cart().get(dish) ?? 0;
              <div [class.no]="soldOut">
                <p><b>{{ dish.name }}</b><small>{{ soldOut ? 'Agotado' : dish.detail + ', ' + money(dish.price) }}</small></p>
                @if (!soldOut) {
                  <span class="q">
                    @if (quantity) {
                      <button type="button" [attr.aria-label]="'Quitar ' + dish.name" (click)="change(dish, -1)">−</button>
                      <output>{{ quantity }}</output>
                    }
                    <button type="button" [attr.aria-label]="'Agregar ' + dish.name" (click)="change(dish, 1)">+</button>
                  </span>
                }
              </div>
            }
          </div>
          <div class="pay">
            <button type="button" class="hot" [disabled]="!total()" (click)="send()">
              @if (total()) {
                <span>Enviar pedido</span><span>{{ money(total()) }}</span>
              } @else {
                <span>{{ sent() ? 'Pedido enviado. ¿Algo más?' : 'Elige algo de la carta' }}</span>
              }
            </button>
          </div>
        </div></div>

        <div class="pan" #panel>
          <header><h3>Panel del local</h3><span role="status">{{ orders().length }} {{ orders().length === 1 ? 'pedido activo' : 'pedidos activos' }}</span></header>
          <div id="ords">
            @for (order of orders(); track order.id) {
              <div class="ord" [class.new]="order.status === 0">
                <b>Mesa {{ order.table }}</b>
                <span>{{ order.text }}<br><strong>{{ statusNames[order.status] }}</strong></span>
                <button type="button" (click)="advance(order)">{{ actions[order.status] }}</button>
              </div>
            } @empty {
              <p>Todo entregado. Haz otro pedido desde el teléfono.</p>
            }
          </div>
          <div class="stk">
            <h3>Marcar como agotado</h3>
            <div>
              @for (dish of dishes; track dish.name) {
                <button type="button" [attr.aria-pressed]="isSoldOut(dish)" (click)="toggleSoldOut(dish)">{{ dish.name }}</button>
              }
            </div>
          </div>
        </div>
      </div>
      <p style="font-size:15px">Demostración hecha para esta página, con platos y pedidos de ejemplo. No se envía nada.</p>
    </section>
  `
})
export class MenuDemoComponent {
  readonly categories = CATEGORIES;
  readonly dishes = DISHES;
  readonly statusNames = ['Nuevo', 'En cocina', 'Listo para servir'];
  readonly actions = ['Aceptar', 'Marcar listo', 'Entregado'];

  readonly category = signal<Category>('Entradas');
  readonly cart = signal<ReadonlyMap<Dish, number>>(new Map());
  readonly soldOut = signal<ReadonlySet<Dish>>(new Set([DISHES[5]]));
  readonly sent = signal(false);
  readonly orders = signal<Order[]>([
    { id: 1, table: 2, text: '2 Cazuela de vacuno, 2 Jugo natural', status: 1 },
    { id: 2, table: 7, text: '1 Kuchen de frambuesa, 1 Café', status: 2 }
  ]);
  readonly visibleDishes = computed(() => DISHES.filter(dish => dish.category === this.category()));
  readonly total = computed(() => [...this.cart()].reduce((sum, [dish, quantity]) => sum + dish.price * quantity, 0));

  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private nextId = 3;

  money(amount: number): string {
    return '$' + amount.toLocaleString('es-CL');
  }

  isSoldOut(dish: Dish): boolean {
    return this.soldOut().has(dish);
  }

  change(dish: Dish, by: number): void {
    this.cart.update(cart => {
      const next = new Map(cart);
      const quantity = (next.get(dish) ?? 0) + by;
      if (quantity > 0) next.set(dish, quantity);
      else next.delete(dish);
      return next;
    });
  }

  send(): void {
    const text = [...this.cart()].map(([dish, quantity]) => `${quantity} ${dish.name}`).join(', ');
    this.orders.update(orders => [{ id: this.nextId++, table: MY_TABLE, text, status: 0 }, ...orders]);
    this.cart.set(new Map());
    this.sent.set(true);
    if (innerWidth <= 860) this.panel().nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  advance(order: Order): void {
    this.orders.update(orders => order.status === 2
      ? orders.filter(({ id }) => id !== order.id)
      : orders.map(o => (o.id === order.id ? { ...o, status: (o.status + 1) as Order['status'] } : o)));
  }

  toggleSoldOut(dish: Dish): void {
    this.soldOut.update(soldOut => {
      const next = new Set(soldOut);
      if (!next.delete(dish)) next.add(dish);
      return next;
    });
    this.cart.update(cart => new Map([...cart].filter(([d]) => d !== dish)));
  }
}
