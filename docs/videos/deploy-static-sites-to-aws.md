# Video script: deploying static sites with aws-site-deploy

15.0 s, 128 BPM (32 beats of 0.46875 s), live architecture. Cuts at 1.88, 5.63, 8.44 and 12.66.

Post: `src/content/blog/deploy-static-sites-to-aws.md`. Diagram: `diagram-skills`, from
`../aws-blogs/brag-output/work/live/gen.py`. Names in the table such as `s3` are its `data-id`s.

Deployment only.

## Verdict: SHIP IT

Supporting sentence from the post (its description): "ask in plain words, say yes, get an HTTPS link."

## Scenes

Layout. 9:16: caption at the top of the safe area, diagram in the middle, the terminal checklist below it, all between 13% and 80%
of the height. 16:9: caption and terminal checklist on the left, diagram on the right.

| Start-end<br>Beat | Diagram and code panel | What moves | Caption | Sound |
|---|---|---|---|---|
| 0.00-1.88<br>Hook | Camera on `me` and `agent`. Terminal: `Deploy the site in ./dist to AWS.` | The prompt types in by 0.70; a pulse runs `ask`. | i just ask. | E5, A5 at 0.00. Key clicks. |
| 1.88-5.63<br>System | Whole diagram. The prompt stays. Below it a checklist, in by 2.34: `account 123456789012`, `private S3 bucket`, `CloudFront + OAC`, then `yes?`. | `s3` and `cloudfront` show as dashed outlines: not created yet. At 4.22 `yes` is typed, turns green, and a pulse runs `ask`. | it asks first. i say yes. | Kick and pulse bass enter. A click per line. Rising blip at 4.22. |
| 5.63-8.44<br>Work 1 | Camera on `agent` and `s3`. Chip by `s3`: "never public". | `s3` turns solid; file packets run `upload` into it. | the bucket stays private. | Ticks with each packet. |
| 8.44-12.66<br>Work 2 | Whole diagram. Chip by `cloudfront`: "5 to 15 minutes". Then `https://<id>.cloudfront.net`. | `cloudfront` turns solid and `oac` lights. At 10.31 a green pulse runs `link` back to `me` and the address appears. | then the link goes live. | Build under the bass. Blip at 10.31. |
| 12.66-15.00<br>Verdict | Diagram dimmed. SHIP IT in mono, large. URL: thedev-blog.tech/blog/deploy-static-sites-to-aws | The verdict cuts in at 12.66, the URL at 13.13; a pulse keeps running `link` behind. | ask, say yes, get https. | Kick drops out. E5, A5 at 13.13. |

The checklist is a summary of what the agent asks and lists, not a transcript. Style it as a list, not as agent
output.

## Reading time

| Line | Words | Needs (s) | Settled for (s) |
|---|---|---|---|
| Deploy the site in ./dist to AWS. | 7 | 2.1 | 4.9 |
| i just ask. | 3 | 0.9 | 1.7 |
| checklist and `yes?` | 8 | 2.4 | 3.2 |
| it asks first. i say yes. | 6 | 1.8 | 3.6 |
| the bucket stays private. | 4 | 1.2 | 2.6 |
| never public | 2 | 0.6 | 2.6 |
| 5 to 15 minutes | 4 | 1.2 | 4.0 |
| then the link goes live. | 5 | 1.5 | 4.0 |
| ask, say yes, get https. | 5 | 1.5 | 2.1 |

## Where the words come from

| On screen | Line in the post |
|---|---|
| "Deploy the site in ./dist to AWS." | The same sentence under "Install it, then just ask" |
| "i just ask." | "say what you want" |
| Checklist, "it asks first. i say yes." | "it asks for your AWS profile and region, shows the account ID for you to confirm, lists what it is about to create, and waits for a **yes**." The account ID is a placeholder. |
| "never public", "the bucket stays private." | "A private S3 bucket, never public" |
| `CloudFront + OAC`, "read via OAC" | "CloudFront with Origin Access Control, so only the CDN can read the bucket" |
| "AWS CLI upload", "aws-site-deploy" | "The agent runs the AWS CLI itself." and "The one that does this is `aws-site-deploy`." |
| "5 to 15 minutes", "then the link goes live." | "The link takes 5 to 15 minutes to go live." |
| `https://<id>.cloudfront.net` | "HTTPS, on a free `cloudfront.net` address" |
| "ask, say yes, get https.", verdict | "ask in plain words, say yes, get an HTTPS link." |

## Share caption

I ask my coding agent to deploy a static site to AWS, say yes, and get an HTTPS link.
https://thedev-blog.tech/blog/deploy-static-sites-to-aws/
