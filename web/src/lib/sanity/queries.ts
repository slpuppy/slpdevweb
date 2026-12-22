/**
 * GROQ queries. Each one is paired with the raw result type it returns
 * (see ./types.ts) and mapped to domain models in ./mappers.ts.
 *
 * GROQ reference: https://www.sanity.io/docs/groq
 */

const imageProjection = `{
  alt,
  asset->{ url, metadata { dimensions { width, height } } }
}`;

const summaryProjection = `
  title,
  "slug": slug.current,
  kind,
  cover ${imageProjection}
`;

export const settingsQuery = `*[_type == "siteSettings"][0]{
  name, role, bio, email, description
}`;

export const projectsByKindQuery = `*[_type == "project" && kind == $kind] | order(order asc, title asc){
  ${summaryProjection}
}`;

export const allProjectsQuery = `*[_type == "project"] | order(kind asc, order asc, title asc){
  ${summaryProjection},
  description,
  links[]{ label, url },
  tags,
  galleryLayout,
  media[]{
    _type,
    alt,
    asset->{ url, metadata { dimensions { width, height } } },
    poster ${imageProjection}
  }
}`;
