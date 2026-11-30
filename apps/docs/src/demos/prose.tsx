import { Prose } from '@void-ds/react';

export function Article() {
  return (
    <Prose style={{ maxWidth: 620 }}>
      <h2>The cascade is the API</h2>
      <p data-lead="">Every Void component is a class, some data attributes and a handful of public custom properties.</p>
      <p>
        That means you can restyle anything with ordinary CSS. Your rules are <strong>unlayered</strong>, so they beat the
        library's layered ones without <code>!important</code>. Read more in <a href="#article">the theming guide</a>.
      </p>
      <blockquote><p>Tokens are the contract; components are a consequence.</p></blockquote>
      <ul>
        <li>Brands change sys tokens only.</li>
        <li>Modes are light-dark() pairs.</li>
      </ul>
    </Prose>
  );
}
