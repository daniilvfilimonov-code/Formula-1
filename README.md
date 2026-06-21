# Dan Formula 1

Браузерная 3D-гонка про Формулу 1. Игрок выбирает трассу, сложность и болид, затем проходит круг на время, зарабатывает монеты и сохраняет рекорды в браузере.

## Управление

- `W` - газ
- `W W` - короткое ускорение
- `A` - ехать левее
- `S` - тормозить, а в зелёной зоне пит-стопа ремонтировать болид
- `D` - ехать правее
- `Esc` - открыть меню

## Что уже есть

- 3 трассы: простая, средняя и сложная
- 4 болида: Ferrari, Mercedes, Aramco и Red Bull
- 3 уровня сложности
- таймер круга
- локальные рекорды
- монеты за финиш и бонус за новый рекорд
- повреждения при вылете с трассы и пит-стоп для ремонта

## Как запустить

Открой `index.html` через локальный сервер. Например через Python:

```bash
python -m http.server 8000
```

Или через Node.js:

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');const root=process.cwd();http.createServer((req,res)=>{let file=path.join(root,req.url==='/'?'index.html':req.url);fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end('Not found');return;}res.end(data);});}).listen(8000)"
```

Потом зайди в браузере на `http://localhost:8000`.

## Как выложить на GitHub Pages

1. Создай репозиторий на GitHub.
2. Загрузи туда файлы проекта.
3. Открой `Settings` -> `Pages`.
4. В `Build and deployment` выбери `Deploy from a branch`.
5. Выбери ветку `main` или `master` и папку `/root`.
6. Сохрани настройки и дождись ссылки на сайт.
