table subject_schedules;
-- student_marks
-- students
-- subject_schedules
-- subjects

-- Составьте отчетную таблицу об успеваемости студентов 
-- по каждому из предметов.
-- Вычислите средний балл по каждому предмету для каждого студента.
select 
	s.id as student_id, 
	firstname, 
	lastname, 
	name as subject_name, 
	round(avg(mark), 2) as avg_mark
from students s
join student_marks sm on sm.student_id = s.id
join subjects sb on sb.id = sm.subject_id
group by s.id, s.firstname, s.lastname, sb.id, sb.name
order by s.id;

-- Составьте по каждому студенту отчет о количестве тех или иных оценок
select 
	s.id as student_id, 
	firstname, 
	lastname,
	mark,
	count(sm.mark) as cnt_marks
from students s
join student_marks sm on sm.student_id = s.id
group by mark, s.firstname, s.lastname, s.id;

-- Найдите самого успевающего и самого неуспевающего студента.
with avg_marks as (
select 
	s.id as student_id, 
	s.firstname, 
	s.lastname,
	round(avg(sm.mark), 2) as avg_mark
from students s
join student_marks sm on sm.student_id = s.id
group by s.id, s.firstname, s.lastname
)
select firstname, lastname, avg_mark
from avg_marks
where avg_mark in (
	select max(avg_mark) from avg_marks
	union
	select min(avg_mark) from avg_marks
);


-- Найдите дисциплину, которая суммарно дается легче всего всем студентам.
select
	sb.id,
	sb.name as subject_name, 
    round(avg(sm.mark), 2) as avg_mark
from student_marks sm
join subjects sb on sb.id = sm.subject_id
group by sb.id, sb.name
order by avg_mark desc
limit 1;

-- Выведите расписание предметов на каждый день.
select 
	`date`,
	group_concat(sb.name order by sb.name separator ', ') as subjects_list
from subject_schedules ss
join subjects sb on sb.id = ss.subject_id 
group by ss.`date`
order by ss.`date`;




