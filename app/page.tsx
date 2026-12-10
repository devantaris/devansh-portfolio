export default function Home() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/gateway.html" />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.location.replace('/gateway.html');`,
        }}
      />
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/gateway.html" />
        <a href="/gateway.html">Enter portfolio</a>
      </noscript>
    </>
  );
}
