import ExternalLink from './ExternalLink.jsx';
import React,{createContext,useContext,useState} from 'react';
import {Image as ImageIcon,Utensils} from 'lucide-react';

const Images=createContext(null);

export function TripPhotoProvider({index,children}){
 return <Images.Provider value={index}>{children}</Images.Provider>;
}

export default function TripPhoto({ownerId,purpose='代表照',variant='wide'}){
 const index=useContext(Images);
 const photo=index?.[ownerId]?.[purpose];
 return <PhotoFrame key={photo?.src??''} photo={photo} variant={variant}/>;
}

function PhotoFrame({photo,variant}){
 const [failed,setFailed]=useState(false);
 const square=variant==='food';
 const Icon=square?Utensils:ImageIcon;
 const show=photo?.src&&!failed;
 return <figure className={`trip-photo trip-photo-${variant}`}>
  {show?<img src={photo.src} alt={photo.alt??''} loading="lazy" decoding="async" referrerPolicy="no-referrer"
    width={square?330:640} height={square?330:400} onError={()=>setFailed(true)}/>
   :<div className="trip-photo-placeholder" data-image-state={failed?'failed':'missing'}><Icon size={20} aria-hidden="true"/><span>{square?'料理照片待補':'照片待補'}</span></div>}
  {(photo?.source||show&&photo?.credit)&&<figcaption>{photo.source?<ExternalLink href={photo.source}>{show?(photo.credit||'圖片來源'):'查看原始圖片來源'}</ExternalLink>:photo.credit}{show&&photo.licenseUrl&&<> · <ExternalLink href={photo.licenseUrl}>{photo.license}</ExternalLink></>}</figcaption>}
 </figure>;
}
