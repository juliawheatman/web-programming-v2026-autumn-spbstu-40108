import React from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

// Обложка рисуется как SVG-картинка прямо в коде: отдельных файлов не нужно
function makeCover(letter, color) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="180">' +
    `<rect width="120" height="180" fill="${color}"/>` +
    '<rect x="8" y="8" width="104" height="164" fill="none" stroke="#ffffff" stroke-width="2"/>' +
    `<text x="60" y="112" font-size="72" font-family="serif" text-anchor="middle" fill="#ffffff">${letter}</text>` +
    '</svg>';

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const books = [
  {
    id: 1,
    title: 'Мастер и Маргарита',
    cover: makeCover('М', '#5a2a45'),
    description:
      'В Москву тридцатых годов приезжает загадочный профессор Воланд со своей свитой. Вскоре в городе начинают происходить необъяснимые события, которые приводят в замешательство литераторов и чиновников. Параллельно разворачивается история Мастера, написавшего роман о Понтии Пилате, и его возлюбленной Маргариты. Ради встречи с ним Маргарита готова заключить сделку с потусторонними силами. Автор соединяет сатиру, мистику и философскую притчу в одном произведении. Книга остаётся одной из самых обсуждаемых в русской литературе.',
  },
  {
    id: 2,
    title: 'Преступление и наказание',
    cover: makeCover('П', '#3b3b3b'),
    description:
      'Бедный студент Родион Раскольников задумывает преступление, чтобы проверить свою теорию о праве сильной личности. После убийства он не находит оправдания себе и мучается страхом и сомнениями. Следователь Порфирий Петрович шаг за шагом подводит его к признанию. Помочь герою находит силы Соня Мармеладова, которая верит в возможность его нравственного возрождения. Роман показывает, как идея может разрушить человека изнутри. Это глубокое исследование вины, совести и ответственности.',
  },
  {
    id: 3,
    title: 'Маленький принц',
    cover: makeCover('М', '#2a5a8a'),
    description:
      'Лётчик, потерпевший аварию в пустыне Сахара, встречает необычного мальчика с далёкой планеты. Маленький принц рассказывает о своей розе, о путешествиях по другим планетам и о встреченных там взрослых. Каждый из них по-своему одинок и поглощён пустыми заботами. На Земле принц знакомится с Лисом, который объясняет, что значит приручить и нести ответственность за того, кого приручил. Сказка написана простым языком, но говорит о дружбе, любви и потере. Её одинаково любят и дети, и взрослые.',
  },
];

function BookCard({book}) {
  const [expanded, setExpanded] = React.useState(false);
  const textRef = React.useRef(null);

  // В развёрнутом состоянии высота равна высоте всего текста,
  // в свёрнутом — одной строке (задаётся в CSS)
  const style =
    expanded && textRef.current
      ? {maxHeight: `${textRef.current.scrollHeight}px`}
      : undefined;

  return (
    <article className="book-card" data-testid="book-card">
      <img
        className="book-cover"
        src={book.cover}
        alt={`Обложка книги «${book.title}»`}
        width="120"
        height="180"
        data-testid="book-cover"
      />
      <div className="book-content">
        <h2 className="book-title" data-testid="book-title">
          {book.title}
        </h2>
        <p
          className="book-description"
          ref={textRef}
          style={style}
          data-testid="book-description"
        >
          {book.description}
        </p>
        <button
          className="toggle-button"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          data-testid="details-toggle"
        >
          {expanded ? 'Свернуть' : 'Развернуть'}
        </button>
      </div>
    </article>
  );
}

function App() {
  return (
    <>
      <h1 className="page-title">Список книг</h1>
      <ul className="book-list" data-testid="book-list">
        {books.map((book) => (
          <li key={book.id}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
    </>
  );
}

createRoot(document.querySelector('[data-testid="app"]')).render(<App />);
