# Button

Кнопка з двома розмірами та двома стилями, за дизайном з Figma.

## Пропси

| Проп        | Тип                              | Дефолт      | Опис                                                        |
|-------------|-----------------------------------|-------------|--------------------------------------------------------------|
| `label`     | `string`                          | `"Button"`  | Текст кнопки                                                 |
| `size`      | `"Medium" \| "Large"`             | `"Medium"`  | Розмір кнопки (padding, font-size)                            |
| `variant`   | `"Primary" \| "Secondary"`        | `"Primary"` | Стиль: суцільна заливка (Primary) чи бордер (Secondary)       |
| `type`      | `"button" \| "submit" \| "reset"` | `"button"`  | Нативний HTML-атрибут `<button type>`                        |
| `className` | `string`                          | `""`        | Додаткові CSS-класи, домерджуються до стандартних             |
| `...props`  | —                                  | —           | Будь-які інші нативні пропси `<button>` (`onClick`, `disabled`, `ref` тощо) |

## Приклад використання

```jsx
import Button from "./Button";

function Example() {
  return (
    <>
      <Button label="Зберегти" size="Medium" variant="Primary" onClick={() => console.log("click")} />
      <Button label="Скасувати" size="Medium" variant="Secondary" />
      <Button label="Недоступно" size="Large" variant="Primary" disabled />
    </>
  );
}
```
