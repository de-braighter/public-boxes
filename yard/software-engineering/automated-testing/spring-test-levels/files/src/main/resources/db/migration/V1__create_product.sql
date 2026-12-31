create table product (
    sku text primary key check (sku <> ''),
    title text not null,
    price numeric(12, 2) not null check (price >= 0)
);

insert into product (sku, title, price) values ('LOOM-1', 'Table loom', 249.00);
