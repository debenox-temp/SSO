import type { SimpleIcon } from 'simple-icons'
import {
  siGmail, siGoogle, siApachesuperset, siErpnext, siKeycloak,
  siGithub, siGitlab, siGit, siBitbucket, siGooglecloud, siDigitalocean,
  siVercel, siNetlify, siCloudflare, siKubernetes, siDocker, siGrafana,
  siPrometheus, siDatadog, siSentry, siJenkins, siCircleci, siJira,
  siConfluence, siTrello, siAsana, siNotion, siFigma, siLinear, siDiscord,
  siZoom, siTelegram, siDropbox, siGoogledrive, siBox, siZendesk, siSap,
  siMongodb, siPostgresql, siMysql, siRedis, siElasticsearch, siClickhouse,
  siTerraform, siAnsible, siRancher, siVault, siAuth0, siOkta, siAuthentik,
  siSupabase, siRedhatopenshift, siSonarqubecloud,
} from 'simple-icons'

export interface BrandIcon {
  slug: string
  title: string
  hex: string
  path: string
}

const toBrand = (icon: SimpleIcon): BrandIcon => ({
  slug: icon.slug,
  title: icon.title,
  hex: `#${icon.hex}`,
  path: icon.path,
})

// Curated brand logos from the official Simple Icons collection
// (https://simpleicons.org). Icons are bundled locally so no external
// requests are made at runtime and the CSP stays tight.
export const brandIcons: BrandIcon[] = [
  siGmail, siGoogle, siApachesuperset, siErpnext, siKeycloak,
  siGithub, siGitlab, siGit, siBitbucket, siGooglecloud, siDigitalocean,
  siVercel, siNetlify, siCloudflare, siKubernetes, siDocker, siGrafana,
  siPrometheus, siDatadog, siSentry, siJenkins, siCircleci, siJira,
  siConfluence, siTrello, siAsana, siNotion, siFigma, siLinear, siDiscord,
  siZoom, siTelegram, siDropbox, siGoogledrive, siBox, siZendesk, siSap,
  siMongodb, siPostgresql, siMysql, siRedis, siElasticsearch, siClickhouse,
  siTerraform, siAnsible, siRancher, siVault, siAuth0, siOkta, siAuthentik,
  siSupabase, siRedhatopenshift, siSonarqubecloud,
].map(toBrand)

export const brandIconMap: Record<string, BrandIcon> = Object.fromEntries(
  brandIcons.map((b) => [b.slug, b]),
)

export const brandIconChoices: string[] = brandIcons.map((b) => `simple-icons:${b.slug}`)
