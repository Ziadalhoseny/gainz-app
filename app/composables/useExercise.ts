export async function useExercise(id:string) {
 const storageKey='gainz_exercise_'+id
 const result=await useFetch<any>('/api/exercises/'+id)
 if(import.meta.client){
  if(result.data.value?.data){try{localStorage.setItem(storageKey,JSON.stringify(result.data.value))}catch{}}
  else {try{const cached=JSON.parse(localStorage.getItem(storageKey)||'null');if(cached?.data){result.data.value=cached;result.error.value=undefined}}catch{}}
 }
 return result
}
