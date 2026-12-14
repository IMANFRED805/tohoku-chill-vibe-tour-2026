import React from 'react';

export default function ExternalLink({href, ...props}) {
 const external = /^(https?:)?\/\//i.test(href ?? '');
 return <a {...props} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}/>;
}
